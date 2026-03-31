# backend/scripts/cleanup.py
import os
import shutil
import psutil

def clean_hf_cache(hf_cache_dir=None):
    hf_cache_dir = hf_cache_dir or os.path.expanduser("~/.cache/huggingface")
    if os.path.exists(hf_cache_dir):
        shutil.rmtree(hf_cache_dir, ignore_errors=True)

def get_free_space_gb(path="C:/"):
    return psutil.disk_usage(path).free / (1024**3)
