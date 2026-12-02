import re

def validate_email(email: str) -> bool:
    email_regex = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    return bool(re.match(email_regex, email))

def validate_password(password: str) -> (bool, str):
    if len(password) < 6:
        return False, "Password must be at least 6 characters long."
    return True, ""

def validate_health_input(data: dict) -> (bool, str):
    required_fields = ['age', 'height', 'weight', 'glucose', 'blood_pressure', 'insulin']
    for field in required_fields:
        if field not in data or data[field] is None or data[field] == '':
            return False, f"The field '{field.replace('_', ' ').capitalize()}' is required."

    try:
        age = float(data['age'])
        height = float(data['height'])
        weight = float(data['weight'])
        glucose = float(data['glucose'])
        bp = float(data['blood_pressure'])
        insulin = float(data['insulin'])

        if age <= 0 or age > 120:
            return False, "Please enter a valid age between 1 and 120."
        if height < 50 or height > 250:
            return False, "Please enter a valid height in cm (between 50 and 250 cm)."
        if weight < 20 or weight > 300:
            return False, "Please enter a valid weight in kg (between 20 and 300 kg)."
        if glucose < 30 or glucose > 600:
            return False, "Please enter a valid glucose level (between 30 and 600 mg/dL)."
        if bp < 30 or bp > 250:
            return False, "Please enter a valid blood pressure (between 30 and 250 mmHg)."
        if insulin < 0 or insulin > 900:
            return False, "Please enter a valid insulin level (between 0 and 900 µU/mL)."

    except ValueError:
        return False, "Health parameters must be valid numeric numbers."

    return True, ""
