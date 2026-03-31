# backend/scripts/spacy_observe.py
import spacy
from collections import defaultdict
from tqdm import tqdm

nlp = spacy.load("en_core_web_sm")

labels = [
    "Enlarged Cardiomediastinum", "Cardiomegaly", "Lung Opacity",
    "Lung Lesion", "Edema", "Consolidation", "Pneumonia", "Atelectasis",
    "Pneumothorax", "Pleural Effusion", "Pleural Other", "Fracture",
    "Support Devices", "No Finding"
]
label_synonyms = { ... }  # copy kernel 32 mapping here (omitted for brevity)

def extract_clauses(sent):
    doc = nlp(sent)
    clauses = []
    for token in doc:
        if token.dep_ == "ROOT":
            clause = " ".join([t.text for t in token.subtree])
            clauses.append(clause)
    return clauses

def extract_observations(reports):
    observations = []
    for report in tqdm(reports):
        doc = nlp(report)
        report_info = defaultdict(str)
        for sent in doc.sents:
            for label in labels:
                if label.lower() in sent.text.lower() or any(syn in sent.text.lower() for syn in label_synonyms.get(label, [])):
                    clauses = extract_clauses(sent.text)
                    report_info[label] += (" ".join(clauses) + " ") if clauses else (sent.text + " ")
        observations.append({label: report_info[label].strip() or "No relevant information" for label in labels})
    return observations
