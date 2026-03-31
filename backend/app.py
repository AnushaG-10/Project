# backend/app.py
import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from scripts.model_loader import ModelWrapper
from scripts.predict import predict_from_bytes

# Basic config from env or defaults
HF_HOME = os.environ.get("HF_HOME", "./hf_cache")
WEIGHTS = os.environ.get("MODEL_WEIGHTS_PATH", "./model/dense-caption-generator_pro.pt")
ENCODER_CKPT = os.environ.get("ENCODER_CKPT", None)
DECODER_CKPT = os.environ.get("DECODER_CKPT", None)

app = FastAPI(title="CXR Caption API")

# Allow React frontend (default dev server runs on port 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # ✅ changed from 5000
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model wrapper will be loaded on startup
model_wrapper = None

@app.on_event("startup")
def startup():
    global model_wrapper
    model_wrapper = ModelWrapper(
    encoder_ckpt=ENCODER_CKPT,
    decoder_ckpt=DECODER_CKPT,
    weights_path=WEIGHTS,   # don’t force None if you have the .pt
    hf_home=HF_HOME
)



@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")   # ✅ keep consistent endpoint name
async def predict(file: UploadFile = File(...)):
    if file.content_type not in ("image/png", "image/jpeg", "image/jpg"):
        raise HTTPException(status_code=400, detail="Upload a PNG/JPEG image.")

    contents = await file.read()
    # Run blocking inference in threadpool
    caption = await run_in_threadpool(predict_from_bytes, model_wrapper, contents)
    print(caption)
    return {"report": caption}
