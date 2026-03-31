# backend/scripts/predict.py
from PIL import Image
import io

def predict_from_bytes(model_wrapper, image_bytes: bytes):
    """
    Given ModelWrapper instance and raw image bytes, return generated caption.
    """
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    caption = model_wrapper.generate_caption(image)
    return caption


def get_index_from_path(dataset, uploaded_path):
    """
    Given a dataset and uploaded image path, return the index of the image in the dataset.
    """
    print(dataset,"home")
    for i, sample in enumerate(dataset):
        if sample['image_path'] == uploaded_path:
            
            return i
    return None


def get_report_for_uploaded_image(dataset, model_wrapper, uploaded_path):
    """
    Given dataset, ModelWrapper, and uploaded image path,
    return the ground-truth DS report.
    """
    idx = get_index_from_path(dataset, uploaded_path)
    if idx is not None:
        return model_wrapper.decode_labels(dataset[idx]['labels'])
    return None
