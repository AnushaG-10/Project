# backend/scripts/dataset.py
from torch.utils.data import Dataset
from PIL import Image

class LoadDataset(Dataset):
    def __init__(self, df, feature_extractor, tokenizer, max_length=384):
        self.images = df['imgs'].values
        self.captions = df['captions'].values
        self.fe = feature_extractor
        self.tok = tokenizer
        self.max_length = max_length

    def __getitem__(self, idx):
        image_path = str(self.images[idx])
        image = Image.open(image_path).convert("RGB")
        image_tensor = self.fe(images=image, return_tensors='pt')['pixel_values'].squeeze()
        caption = self.captions[idx]
        labels = self.tok(
            caption,
            max_length=self.max_length,
            truncation=True,
            padding='max_length',
            return_tensors='pt'
        )['input_ids'][0]

        # Return pixel values, labels, and image path
        return {
            'pixel_values': image_tensor,
            'labels': labels,
            'image_path': image_path
        }

    def __len__(self):
        return len(self.images)
