# Dataset Download Instructions

## Maternal Health Risk Dataset

### Source
**Kaggle**: https://www.kaggle.com/code/yasserhessein/classification-maternal-health-5-algorithms-ml/input

### Manual Download Steps

1. **Visit Kaggle**
   - Go to: https://www.kaggle.com/code/yasserhessein/classification-maternal-health-5-algorithms-ml/input
   - Or search for "Maternal Health Risk Data Set" on Kaggle

2. **Download the Dataset**
   - Click on "Download" button
   - File name: `Maternal Health Risk Data Set.csv`
   - Size: ~50 KB

3. **Place the File**
   - Create directory: `backend/api/ml_models/data/`
   - Copy the CSV file to: `backend/api/ml_models/data/Maternal_Health_Risk_Data.csv`

### Alternative: Direct Link
If you have Kaggle API configured:
```bash
kaggle datasets download -d csafrit2/maternal-health-risk-data
unzip maternal-health-risk-data.zip -d backend/api/ml_models/data/
```

### Dataset Structure

The CSV file should have these columns:
- Age
- SystolicBP
- DiastolicBP
- BS (Blood Sugar)
- BodyTemp
- HeartRate
- RiskLevel (target variable: low risk, mid risk, high risk)

### Sample Data

```csv
Age,SystolicBP,DiastolicBP,BS,BodyTemp,HeartRate,RiskLevel
25,130,80,15.0,98.0,86,high risk
35,140,90,13.0,98.0,70,high risk
29,90,70,8.0,100.0,80,high risk
```

### After Download

Run the training script:
```bash
cd backend/api/ml_models
python train_miscarriage_model.py data/Maternal_Health_Risk_Data.csv
```
