# backend/scripts/preprocess.py
import os
import pandas as pd

def build_images_captions(df2_path, df1_path, images_base_dir):
    """
    Replicates kernels 2,3,7 logic:
    - loads the two CSVs
    - selects df2 rows with projection == 'Frontal'
    - matches uid to df1 to get 'findings' as caption
    - returns a dataframe {imgs, captions} with full image paths
    """
    df2 = pd.read_csv(df2_path)
    df1 = pd.read_csv(df1_path)

    df2 = df2[df2['projection'] == 'Frontal'].reset_index(drop=True)

    rows = []
    for i in range(len(df2)):
        uid = df2.iloc[i]['uid']
        image = df2.iloc[i]['filename']
        index = df1.loc[df1['uid'] == uid]
        if index.empty:
            continue
        idx = index.index[0]
        caption = df1.iloc[idx]['findings']
        if isinstance(caption, float):  # NaN case
            continue
        full_img_path = os.path.join(images_base_dir, image)
        rows.append({'imgs': full_img_path, 'captions': caption})

    images_captions_df = pd.DataFrame(rows)
    return images_captions_df
