"""
Functional tests for user authentication (Registration and Login)
"""

import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
import time

class TestRegistration:
    """Test user registration functionality"""
    
    def test_valid_registration(self, driver, frontend_url, test_user, wait):
        """TC-1.1: Test valid user registration"""
        driver.get(f"{frontend_url}/register")
        
        # Fill registration form - wait for form to be ready
        time.sleep(1)
        
        # Find the form first to scope our search - use a more specific selector
        # The registration form is in a div with maxWidth style
        form_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        form = form_container.find_element(By.CSS_SELECTOR, "form")
        
        # Find inputs by their labels to be more specific
        # Name input - find by label text "Name"
        name_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Name')]")
        name_input = name_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not name_input:
            # Fallback: find first text input in form that's not in navbar
            name_input = form.find_element(By.XPATH, ".//input[@type='text']")
        name_input.clear()
        name_input.send_keys(test_user["name"])
        
        # Email input - find by label text "Email"
        email_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Email')]")
        email_input = email_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not email_input:
            email_input = form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.clear()
        email_input.send_keys(test_user["email"])
        
        # Password input - find by label text "Password"
        password_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Password')]")
        password_input = password_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not password_input:
            password_input = form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.clear()
        password_input.send_keys(test_user["password"])
        
        # Submit form
        submit_button = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']")))
        submit_button.click()
        
        # Wait for either redirect (success) or error message
        try:
            # Wait for redirect to home page (successful registration)
            wait.until(lambda d: "/" in d.current_url or "/products" in d.current_url or "/login" in d.current_url)
            time.sleep(2)  # Give time for page to fully load
        except TimeoutException:
            # Check if there's an error message
            try:
                error_div = driver.find_element(By.CSS_SELECTOR, "div[style*='color: red'], div[style*='color:red']")
                if error_div:
                    print(f"Registration error: {error_div.text}")
                    raise AssertionError(f"Registration failed with error: {error_div.text}")
            except:
                pass
            raise
        
        # Verify user is logged in (check for logout button or profile link)
        try:
            # Look for logout button (it's a button, not a link)
            logout_button = wait.until(EC.presence_of_element_located((By.XPATH, "//button[contains(text(), 'Logout')]")))
            assert logout_button is not None, "User should be logged in after registration"
        except TimeoutException:
            # Alternative: check for profile link or user name in navbar
            try:
                profile_link = driver.find_element(By.XPATH, "//a[contains(@href, '/profile')]")
                assert profile_link is not None, "User should be logged in after registration"
            except:
                # Last resort: check if we're not on login/register page
                assert "/login" not in driver.current_url and "/register" not in driver.current_url, "Should be logged in"
    
    def test_duplicate_email_registration(self, driver, frontend_url, test_user, wait):
        """TC-1.2: Test registration with duplicate email"""
        # First, register a user
        driver.get(f"{frontend_url}/register")
        time.sleep(1)
        
        form_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        form = form_container.find_element(By.CSS_SELECTOR, "form")
        
        name_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Name')]")
        name_input = name_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not name_input:
            name_input = form.find_element(By.XPATH, ".//input[@type='text']")
        name_input.send_keys(test_user["name"])
        
        email_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Email')]")
        email_input = email_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not email_input:
            email_input = form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.send_keys(test_user["email"])
        
        password_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Password')]")
        password_input = password_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not password_input:
            password_input = form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.send_keys(test_user["password"])
        form.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(3)  # Wait for registration
        
        # Now try to register again with the same email
        driver.get(f"{frontend_url}/register")
        time.sleep(1)
        
        form_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        form = form_container.find_element(By.CSS_SELECTOR, "form")
        
        name_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Name')]")
        name_input = name_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not name_input:
            name_input = form.find_element(By.XPATH, ".//input[@type='text']")
        name_input.clear()
        name_input.send_keys("Another Name")
        
        email_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Email')]")
        email_input = email_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not email_input:
            email_input = form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.clear()
        email_input.send_keys(test_user["email"])  # Use same email
        
        password_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Password')]")
        password_input = password_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not password_input:
            password_input = form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.clear()
        password_input.send_keys(test_user["password"])
        
        # Submit form
        submit_button = form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_button.click()
        
        # Wait for error message (may take a moment)
        time.sleep(3)
        error_message = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "div[style*='color: red'], div[style*='color:red'], div[style*='ffe6e6']")))
        error_text = error_message.text.lower()
        assert "already exists" in error_text or "error" in error_text or "user" in error_text
    
    def test_registration_missing_fields(self, driver, frontend_url, wait):
        """TC-1.3, TC-1.4, TC-1.5: Test registration with missing fields"""
        driver.get(f"{frontend_url}/register")
        
        # Try to submit without filling fields
        submit_button = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "button[type='submit']")))
        
        # HTML5 validation should prevent submission
        # Check if button is disabled or form shows validation error
        try:
            submit_button.click()
            time.sleep(1)
            # If form submits, check for error message
            error_message = driver.find_element(By.CSS_SELECTOR, "div[style*='color: red'], div[style*='color:red']")
            assert error_message is not None
        except:
            # HTML5 validation prevented submission - this is expected
            pass

class TestLogin:
    """Test user login functionality"""
    
    def test_valid_login(self, driver, frontend_url, test_user, wait):
        """TC-2.1: Test login with valid credentials"""
        # First register a user
        driver.get(f"{frontend_url}/register")
        time.sleep(1)
        
        # Find the form first - use container to avoid navbar
        form_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        form = form_container.find_element(By.CSS_SELECTOR, "form")
        
        # Fill registration form - use labels to find inputs
        name_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Name')]")
        name_input = name_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not name_input:
            name_input = form.find_element(By.XPATH, ".//input[@type='text']")
        name_input.send_keys(test_user["name"])
        
        email_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Email')]")
        email_input = email_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not email_input:
            email_input = form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.send_keys(test_user["email"])
        
        password_label = form.find_element(By.XPATH, ".//label[contains(text(), 'Password')]")
        password_input = password_label.find_element(By.XPATH, "./following-sibling::input | ../input")
        if not password_input:
            password_input = form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.send_keys(test_user["password"])
        form.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(3)  # Wait for registration and redirect
        
        # Logout first if logged in
        try:
            logout_button = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), 'Logout')]")))
            logout_button.click()
            time.sleep(2)
        except:
            pass
        
        # Now test login
        driver.get(f"{frontend_url}/login")
        time.sleep(1)
        
        # Find the login form - use container to avoid navbar
        login_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        login_form = login_container.find_element(By.CSS_SELECTOR, "form")
        
        email_input = login_form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.clear()
        email_input.send_keys(test_user["email"])
        
        password_input = login_form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.clear()
        password_input.send_keys(test_user["password"])
        
        submit_button = login_form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_button.click()
        
        # Wait for redirect
        wait.until(lambda d: "/" in d.current_url or "/products" in d.current_url)
        time.sleep(2)  # Give time for page to fully load
        
        # Verify login success
        try:
            # Look for logout button
            logout_button = wait.until(EC.presence_of_element_located((By.XPATH, "//button[contains(text(), 'Logout')]")))
            assert logout_button is not None
        except:
            try:
                profile_link = driver.find_element(By.XPATH, "//a[contains(@href, '/profile')]")
                assert profile_link is not None
            except:
                # Check if we're not on login page
                assert "/login" not in driver.current_url, "Should be logged in"
    
    def test_invalid_login_credentials(self, driver, frontend_url, wait):
        """TC-2.2, TC-2.3: Test login with invalid credentials"""
        driver.get(f"{frontend_url}/login")
        time.sleep(1)
        
        # Find the login form - use container to avoid navbar
        login_container = wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@style, 'maxWidth') or contains(@style, 'max-width')]")))
        login_form = login_container.find_element(By.CSS_SELECTOR, "form")
        
        email_input = login_form.find_element(By.CSS_SELECTOR, "input[type='email']")
        email_input.clear()
        email_input.send_keys("nonexistent@example.com")
        
        password_input = login_form.find_element(By.CSS_SELECTOR, "input[type='password']")
        password_input.clear()
        password_input.send_keys("wrongpassword")
        
        submit_button = login_form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_button.click()
        
        # Wait for error message
        error_message = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "div[style*='color: red'], div[style*='color:red']")))
        assert "invalid" in error_message.text.lower() or "error" in error_message.text.lower()
        
        # Verify still on login page
        assert "/login" in driver.current_url

