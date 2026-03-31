# backend/scripts/model_loader.py
import os
import torch
from transformers import (
    VisionEncoderDecoderModel,
    AutoFeatureExtractor,
    AutoTokenizer,
)
from PIL import Image

class ModelWrapper:
    """
    Wrapper for VisionEncoderDecoderModel that can:
    1. Decode ground-truth labels from dataset
    2. Generate report from an image
    """

    def __init__(self,
                 encoder_ckpt=None,
                 decoder_ckpt=None,
                 weights_path=None,
                 device=None,
                 hf_home=None,
                 max_length=384,
                 num_beams=4):
        if hf_home:
            os.environ["HF_HOME"] = hf_home

        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        self.encoder_checkpoint = encoder_ckpt or os.environ.get(
            "ENCODER_CKPT", "facebook/deit-tiny-patch16-224"
        )
        self.decoder_checkpoint = decoder_ckpt or os.environ.get(
            "DECODER_CKPT", "sshleifer/tiny-gpt2"
        )
        self.weights_path = weights_path or os.environ.get("MODEL_WEIGHTS_PATH", None)
        self.max_length = max_length
        self.num_beams = num_beams

        # Load tokenizer and feature extractor
        self.feature_extractor = AutoFeatureExtractor.from_pretrained(self.encoder_checkpoint)
        self.tokenizer = AutoTokenizer.from_pretrained(self.decoder_checkpoint)

        # Ensure pad token exists
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token

        # Load encoder-decoder model
        self.model = VisionEncoderDecoderModel.from_encoder_decoder_pretrained(
            self.encoder_checkpoint, self.decoder_checkpoint
        )

        # Load weights if available
        if self.weights_path and os.path.exists(self.weights_path):
            state = torch.load(self.weights_path, map_location="cpu")
            self.model.load_state_dict(state)

        self.model.to(self.device)
        self.model.eval()

        # Configure special tokens
        self.model.config.decoder_start_token_id = getattr(self.tokenizer, "bos_token_id", None) or self.tokenizer.cls_token_id
        self.model.config.pad_token_id = self.tokenizer.pad_token_id
        self.model.config.eos_token_id = self.tokenizer.eos_token_id

    def generate_caption(self, pil_image):
        """
        Generate a report from a PIL image (RGB or grayscale)
        """
        if pil_image.mode != "RGB":
            pil_image = pil_image.convert("RGB")

        inputs = self.feature_extractor(images=pil_image, return_tensors="pt")["pixel_values"].to(self.device)

        with torch.no_grad():
            out_ids = self.model.generate(
                inputs,
                num_beams=self.num_beams,
                max_length=self.max_length,
                early_stopping=True
            )

        text = self.tokenizer.decode(out_ids[0], skip_special_tokens=True)
        return text

    def decode_labels(self, label_ids):
        """
        Decode ground-truth label IDs from dataset safely (ignoring -100 tokens)
        """
        clean_ids = [int(i) for i in label_ids if int(i) != -100]
        return self.tokenizer.decode(clean_ids, skip_special_tokens=True)
