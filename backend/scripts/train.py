# backend/train.py
"""
Train (or re-run lightweight training) and save model+tokenizer.

This script:
- loads dataset CSVs using your preprocess.py helper
- prepares feature_extractor & tokenizer
- creates HuggingFace Seq2SeqTrainer and runs training (or a short run)
- saves model in two formats:
    1) Hugging Face save_pretrained (recommended): ./model/cxr_caption_model
    2) torch state_dict: ./model/dense-caption-generator_pro.pt

Usage:
    cd supplychainfinal-main/backend
    python train.py \
        --df2 path_to_df2.csv \
        --df1 path_to_df1.csv \
        --images_dir "D:/cxr report generation/images/images_normalized" \
        --output_dir "./model/cxr_caption_model" \
        --epochs 1
"""
import argparse
import os
import torch
from transformers import (
    AutoFeatureExtractor,
    AutoTokenizer,
    VisionEncoderDecoderModel,
    Seq2SeqTrainingArguments,
    Seq2SeqTrainer,
    default_data_collator,
)
from scripts.dataset import LoadDataset
from scripts.preprocess import build_images_captions


def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument("--df2", required=True)
    p.add_argument("--df1", required=True)
    p.add_argument("--images_dir", required=True)
    p.add_argument("--output_dir", default="./model/cxr_caption_model")
    p.add_argument("--encoder_ckpt", default="facebook/deit-tiny-patch16-224")
    p.add_argument("--decoder_ckpt", default="sshleifer/tiny-gpt2")
    p.add_argument("--per_device_train_batch_size", type=int, default=1)
    p.add_argument("--per_device_eval_batch_size", type=int, default=1)
    p.add_argument("--epochs", type=int, default=1)
    p.add_argument("--max_length", type=int, default=384)
    p.add_argument("--save_state_dict", action="store_true")
    return p.parse_args()

def main():
    args = parse_args()
    os.makedirs(args.output_dir, exist_ok=True)
    # 1) Build dataset dataframe
    images_captions_df = build_images_captions(args.df2, args.df1, args.images_dir)
    if images_captions_df.empty:
        raise RuntimeError("Built images_captions_df is empty - check CSV/paths.")

    # 2) feature extractor + tokenizer
    fe = AutoFeatureExtractor.from_pretrained(args.encoder_ckpt)
    tok = AutoTokenizer.from_pretrained(args.decoder_ckpt)
    if tok.pad_token is None:
        tok.pad_token = tok.eos_token

    # 3) dataset split
    from sklearn.model_selection import train_test_split
    train_df, test_df = train_test_split(images_captions_df, test_size=0.2, random_state=42)
    train_ds = LoadDataset(train_df, fe, tok, max_length=args.max_length)
    eval_ds = LoadDataset(test_df, fe, tok, max_length=args.max_length)

    # 4) model
    model = VisionEncoderDecoderModel.from_encoder_decoder_pretrained(
        args.encoder_ckpt, args.decoder_ckpt
    )

    # make sure tokenizer padding present
    if tok.pad_token is None:
        tok.add_special_tokens({'pad_token': '[PAD]'})
        model.resize_token_embeddings(len(tok))

    model.config.decoder_start_token_id = getattr(tok, "bos_token_id", None) or getattr(tok, "cls_token_id", None)
    model.config.pad_token_id = tok.pad_token_id
    model.config.vocab_size = len(tok)

    # 5) training args - keep small by default
    training_args = Seq2SeqTrainingArguments(
        output_dir=os.path.join(args.output_dir, "hf_trainer"),
        eval_strategy="epoch",
        per_device_train_batch_size=args.per_device_train_batch_size,
        per_device_eval_batch_size=args.per_device_eval_batch_size,
        learning_rate=5e-5,
        weight_decay=0.01,
        num_train_epochs=args.epochs,
        save_strategy="epoch",
        report_to="none",
        gradient_accumulation_steps=1,
        no_cuda=not torch.cuda.is_available(),
    )

    trainer = Seq2SeqTrainer(
        model=model,
        args=training_args,
        train_dataset=train_ds,
        eval_dataset=eval_ds,
        tokenizer=tok,
        data_collator=default_data_collator,
    )

    # 6) train
    print("Starting training...")
    trainer.train()
    print("Training finished.")

    # 7) Save in HF format (recommended)
    print(f"Saving HuggingFace pretrained to {args.output_dir} ...")
    model.save_pretrained(args.output_dir)
    tok.save_pretrained(args.output_dir)
    print("Saved HuggingFace model + tokenizer.")

    # 8) Optionally save state_dict (compat with existing model_loader)
    state_dict_path = os.path.join(os.path.dirname(args.output_dir), "dense-caption-generator_pro.pt")
    torch.save(model.state_dict(), state_dict_path)
    print(f"Saved state_dict to {state_dict_path}")

if __name__ == "__main__":
    main()
