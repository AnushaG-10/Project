# backend/evaluate.py
"""
Load the saved model (HuggingFace or state_dict) using ModelWrapper and run inference
on a small evaluation set (or single image). Prints sample predictions and computes BLEU/BERTScore.

Usage:
    cd supplychainfinal-main/backend
    python evaluate.py --model_dir ./model/cxr_caption_model --df2 path_to_df2.csv --df1 path_to_df1.csv --images_dir "D:/cxr report generation/images/images_normalized" --num_samples 50
"""
import argparse
import os
from scripts.model_loader import ModelWrapper
from scripts.preprocess import build_images_captions
from tqdm import tqdm
import evaluate as hf_eval
from bert_score import BERTScorer

def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument("--model_dir", default="./model/cxr_caption_model",
                   help="If present, ModelWrapper will still use encoder/decoder ckpts but we pass weights_path if needed.")
    p.add_argument("--weights_path", default=None,
                   help="Optional state_dict path (dense-caption-generator_pro.pt). If None, ModelWrapper will fall back to HF checkpoints.")
    p.add_argument("--df2", required=True)
    p.add_argument("--df1", required=True)
    p.add_argument("--images_dir", required=True)
    p.add_argument("--num_samples", type=int, default=100)
    return p.parse_args()

def main():
    args = parse_args()
    # Build test dataframe (same helper as training)
    images_captions_df = build_images_captions(args.df2, args.df1, args.images_dir)
    if images_captions_df.empty:
        raise RuntimeError("images_captions_df empty, check CSVs and image paths.")

    # instantiate wrapper. If you saved HF format, prefer to point ModelWrapper to the encoder/decoder originally used;
    # ModelWrapper will load state_dict if you provided weights_path
    wrapper = ModelWrapper(
        encoder_ckpt=None,       # keep defaults or pass the exact encoder used in training
        decoder_ckpt=None,
        weights_path=args.weights_path,
        hf_home=None,
    )
    
    # pick some samples
    sample_df = images_captions_df.sample(min(args.num_samples, len(images_captions_df)), random_state=42)
    predictions = []
    references = []

    for idx, row in tqdm(sample_df.iterrows(), total=sample_df.shape[0]):
        img_path = row['imgs']
        ref = row['captions']
        try:
            pred = wrapper.generate_caption(__import__("PIL").Image.open(img_path).convert("RGB"))
        except Exception as e:
            print("Error predicting for", img_path, e)
            pred = ""
        predictions.append(pred)
        references.append(ref)

    # print some examples
    print("\n=== Examples ===")
    for i in range(min(6, len(predictions))):
        print(f"REF  : {references[i]}")
        print(f"PRED : {predictions[i]}")
        print("-----")

    # compute BLEU
    bleu = hf_eval.load("bleu")
    try:
        bleu_res = bleu.compute(predictions=predictions, references=[[r] for r in references])
    except Exception as e:
        print("BLEU compute error:", e)
        bleu_res = {}

    # BERTScore
    scorer = BERTScorer(model_type='bert-base-uncased', batch_size=8, device=wrapper.device)
    P, R, F1 = scorer.score(predictions, references)

    print("\n=== Metrics ===")
    print("BLEU:", bleu_res)
    print("BERTScore (P,R,F1):", float(P.mean()), float(R.mean()), float(F1.mean()))

if __name__ == "__main__":
    main()
