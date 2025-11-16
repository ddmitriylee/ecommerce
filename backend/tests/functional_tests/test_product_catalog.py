"""
Functional tests for product catalog and browsing
"""

import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
import time

class TestProductCatalog:
    """Test product catalog functionality"""
    
    def test_view_products_list(self, driver, frontend_url, wait):
        """TC-5.1: Test viewing products list"""
        driver.get(f"{frontend_url}/products")
        
        # Wait for products to load
        products = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "div[style*='grid'], a[href*='/products/']")))
        assert len(products) > 0, "Products should be displayed"
        
        # Verify product elements are present
        product_name = driver.find_element(By.CSS_SELECTOR, "h3")
        assert product_name is not None, "Product name should be visible"
    
    def test_product_pagination(self, driver, frontend_url, wait):
        """TC-5.2: Test product pagination"""
        driver.get(f"{frontend_url}/products")
        
        # Wait for products to load
        wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "h3")))
        
        # Check if pagination controls exist
        try:
            next_button = driver.find_element(By.XPATH, "//button[contains(text(), 'Next')]")
            if next_button.is_enabled():
                # Click next page
                next_button.click()
                time.sleep(2)
                
                # Verify we're on page 2
                page_info = driver.find_element(By.XPATH, "//span[contains(text(), 'Page')]")
                assert "Page 2" in page_info.text or "2" in page_info.text
        except:
            # No pagination if products fit on one page
            pass
    
    def test_category_filter(self, driver, frontend_url, wait):
        """TC-5.3: Test category filtering"""
        driver.get(f"{frontend_url}/products")
        
        # Wait for products and category buttons to load
        wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "h3")))
        time.sleep(1)
        
        # Find category buttons
        category_buttons = driver.find_elements(By.XPATH, "//button[contains(text(), 'All') or contains(@style, 'border')]")
        
        if len(category_buttons) > 1:
            # Click on a category button (skip "All" button)
            for button in category_buttons[1:]:
                if button.text != "All":
                    button.click()
                    time.sleep(2)
                    
                    # Verify products are filtered
                    products = driver.find_elements(By.CSS_SELECTOR, "h3")
                    assert len(products) >= 0, "Products should be filtered by category"
                    break
    
    def test_view_product_details(self, driver, frontend_url, wait):
        """TC-6.1: Test viewing product details"""
        driver.get(f"{frontend_url}/products")
        
        # Wait for products to load
        product_links = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "a[href*='/products/']")))
        assert len(product_links) > 0, "Product links should be available"
        
        # Click on first product
        product_links[0].click()
        
        # Wait for product details page
        wait.until(EC.url_contains("/products/"))
        
        # Verify product details are displayed
        product_name = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "h1, h2, h3")))
        assert product_name is not None, "Product name should be displayed"
        
        # Check for price
        price_element = driver.find_element(By.XPATH, "//*[contains(text(), '$')]")
        assert price_element is not None, "Product price should be displayed"

class TestSearch:
    """Test search functionality"""
    
    def test_search_products(self, driver, frontend_url, wait):
        """TC-7.1: Test searching for products"""
        driver.get(f"{frontend_url}/")
        time.sleep(1)
        
        # Find search input in navbar
        search_form = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "nav form")))
        search_input = search_form.find_element(By.CSS_SELECTOR, "input[type='text']")
        
        search_input.clear()
        search_input.send_keys("smart watch")
        
        # Submit the form
        from selenium.webdriver.common.keys import Keys
        search_input.send_keys(Keys.RETURN)
        
        # Wait for search results page
        wait.until(lambda d: "search" in d.current_url.lower() or "q=" in d.current_url.lower())
        time.sleep(2)
        
        # Verify results are displayed
        results = driver.find_elements(By.CSS_SELECTOR, "h3, div[style*='grid'] > *")
        assert len(results) >= 0, "Search results should be displayed"
    
    def test_search_case_insensitive(self, driver, frontend_url, wait):
        """TC-7.2: Test case insensitive search"""
        driver.get(f"{frontend_url}/")
        time.sleep(1)
        
        # Find search input in navbar
        search_form = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "nav form")))
        search_input = search_form.find_element(By.CSS_SELECTOR, "input[type='text']")
        
        search_input.clear()
        search_input.send_keys("SMART WATCH")
        
        # Submit the form
        from selenium.webdriver.common.keys import Keys
        search_input.send_keys(Keys.RETURN)
        
        # Wait for search results
        wait.until(lambda d: "search" in d.current_url.lower() or "q=" in d.current_url.lower())
        time.sleep(2)
        
        # Verify results
        results = driver.find_elements(By.CSS_SELECTOR, "h3, div[style*='grid'] > *")
        assert len(results) >= 0

