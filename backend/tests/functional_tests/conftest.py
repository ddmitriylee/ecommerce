"""
Pytest configuration and fixtures for Selenium functional tests
"""

import pytest
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
from webdriver_manager.chrome import ChromeDriverManager
import time

# Configuration
FRONTEND_URL = "http://localhost:3000"  # Frontend port
BACKEND_URL = "http://localhost:2000"

@pytest.fixture(scope="function")
def driver():
    """Create and configure Chrome WebDriver"""
    chrome_options = Options()
    # Uncomment for headless mode
    # chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--window-size=1920,1080")
    
    # Try to use system chromedriver first (from brew), then fallback to webdriver-manager
    import os
    import subprocess
    
    chromedriver_path = None
    
    # Check if chromedriver is available via brew or in PATH
    try:
        result = subprocess.run(['which', 'chromedriver'], capture_output=True, text=True, timeout=5)
        if result.returncode == 0:
            chromedriver_path = result.stdout.strip()
            # Verify it's executable
            if chromedriver_path and os.path.isfile(chromedriver_path) and os.access(chromedriver_path, os.X_OK):
                print(f"Using chromedriver from: {chromedriver_path}")
            else:
                chromedriver_path = None
    except:
        pass
    
    # If not found, use webdriver-manager but fix the path
    if not chromedriver_path:
        try:
            driver_path = ChromeDriverManager().install()
            # webdriver-manager sometimes returns a directory, find the actual executable
            if os.path.isdir(driver_path):
                # Look for chromedriver in the directory
                for root, dirs, files in os.walk(driver_path):
                    for file in files:
                        if file == 'chromedriver' and os.access(os.path.join(root, file), os.X_OK):
                            chromedriver_path = os.path.join(root, file)
                            break
                    if chromedriver_path:
                        break
            elif os.path.isfile(driver_path) and os.access(driver_path, os.X_OK):
                chromedriver_path = driver_path
            else:
                # Last resort: try to find it in common locations
                possible_paths = [
                    os.path.join(driver_path, 'chromedriver'),
                    os.path.join(os.path.dirname(driver_path), 'chromedriver'),
                ]
                for path in possible_paths:
                    if os.path.isfile(path) and os.access(path, os.X_OK):
                        chromedriver_path = path
                        break
        except Exception as e:
            print(f"Warning: Could not set up ChromeDriver automatically: {e}")
            print("Please install chromedriver manually: brew install chromedriver")
            raise
    
    if chromedriver_path:
        service = Service(chromedriver_path)
    else:
        # Fallback: let Selenium find it in PATH
        service = Service()
    
    driver = None
    try:
        driver = webdriver.Chrome(service=service, options=chrome_options)
        driver.implicitly_wait(10)
        driver.maximize_window()
        
        yield driver
        
    except Exception as e:
        print(f"Error creating driver: {e}")
        raise
    finally:
        if driver:
            try:
                driver.quit()
            except:
                pass

@pytest.fixture
def wait(driver):
    """WebDriverWait instance"""
    return WebDriverWait(driver, 10)

@pytest.fixture
def frontend_url():
    """Frontend URL"""
    return FRONTEND_URL

@pytest.fixture
def backend_url():
    """Backend URL"""
    return BACKEND_URL

@pytest.fixture
def test_user():
    """Test user credentials"""
    import random
    timestamp = int(time.time())
    return {
        "email": f"testuser{timestamp}@example.com",
        "password": "password123",
        "name": f"Test User {timestamp}"
    }

def wait_for_element(driver, by, value, timeout=10):
    """Helper function to wait for element"""
    try:
        element = WebDriverWait(driver, timeout).until(
            EC.presence_of_element_located((by, value))
        )
        return element
    except TimeoutException:
        return None

def wait_for_text(driver, by, value, text, timeout=10):
    """Helper function to wait for text in element"""
    try:
        element = WebDriverWait(driver, timeout).until(
            EC.text_to_be_present_in_element((by, value), text)
        )
        return element
    except TimeoutException:
        return None

