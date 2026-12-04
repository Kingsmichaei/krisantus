import pytest

from app.utils.phone import is_valid_phone, to_international_digits, whatsapp_url


@pytest.mark.parametrize(
    "raw",
    [
        "08031234567",
        "0803 123 4567",
        "+234 803 123 4567",
        "2348031234567",
        "00234 803 123 4567",
        "(0803) 123-4567",
    ],
)
def test_nigerian_formats_normalise_to_234(raw):
    assert to_international_digits(raw) == "2348031234567"


@pytest.mark.parametrize("raw", ["", "abc", "123", "0803-abc-4567", "+" + "1" * 20])
def test_invalid_numbers_rejected(raw):
    assert not is_valid_phone(raw)
    assert to_international_digits(raw) is None


def test_whatsapp_url_encodes_text():
    url = whatsapp_url("08031234567", "Hello Ada & team")
    assert url == "https://wa.me/2348031234567?text=Hello%20Ada%20%26%20team"
