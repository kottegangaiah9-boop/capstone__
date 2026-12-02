import os
import pandas as pd
import requests

DATASET_URL = "https://raw.githubusercontent.com/npradaschnor/Pima-Indians-Diabetes-Dataset/master/diabetes.csv"
DATASET_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(DATASET_DIR, "diabetes.csv")

def fetch_data():
    os.makedirs(DATASET_DIR, exist_ok=True)
    print(f"Downloading real-world Pima Indians Diabetes Dataset from {DATASET_URL}...")
    response = requests.get(DATASET_URL)
    if response.status_code == 200:
        with open(DATASET_PATH, "wb") as f:
            f.write(response.content)
        print(f"Dataset successfully saved to {DATASET_PATH}")
        df = pd.read_csv(DATASET_PATH)
        print(f"Dataset shape: {df.shape}")
        print(df.head())
        return df
    else:
        raise Exception(f"Failed to download dataset. HTTP Status: {response.status_code}")

if __name__ == "__main__":
    fetch_data()
