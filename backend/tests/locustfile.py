"""
Locust load testing script for e-commerce API
Install: pip install locust
Run: locust -f locustfile.py --host=http://localhost:2000
"""

from locust import HttpUser, task, between
import random
import json

# Test data - these should match your seeded data
PRODUCT_IDS = []  # Will be populated at start
USER_CREDENTIALS = []  # Will be populated at start
SEARCH_KEYWORDS = ["laptop", "phone", "book", "shirt", "shoes", "watch", "camera", "headphones"]


class ECommerceUser(HttpUser):
    wait_time = between(1, 3)  # Wait 1-3 seconds between tasks
    
    def on_start(self):
        """Called when a user starts. Login and get token."""
        # Get products list to populate PRODUCT_IDS
        response = self.client.get("/api/products?limit=100")
        if response.status_code == 200:
            data = response.json()
            global PRODUCT_IDS
            PRODUCT_IDS = [item["_id"] for item in data.get("items", [])]
        
        # Login with a test user
        # Note: You may need to adjust credentials based on your seed data
        email = f"user{random.randint(1, 100)}@example.com"
        password = "password123"
        
        login_response = self.client.post(
            "/api/auth/login",
            json={"email": email, "password": password}
        )
        
        if login_response.status_code == 200:
            self.token = login_response.json().get("token")
            self.client.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            # If login fails, try to register
            register_response = self.client.post(
                "/api/auth/register",
                json={
                    "email": email,
                    "password": password,
                    "name": f"Test User {random.randint(1, 1000)}"
                }
            )
            if register_response.status_code == 201:
                self.token = register_response.json().get("token")
                self.client.headers = {"Authorization": f"Bearer {self.token}"}
    
    @task(3)
    def browse_products(self):
        """Browse products - most common action"""
        page = random.randint(1, 5)
        self.client.get(f"/api/products?page={page}&limit=20")
    
    @task(2)
    def view_product(self):
        """View a specific product"""
        if PRODUCT_IDS:
            product_id = random.choice(PRODUCT_IDS)
            self.client.get(f"/api/products/{product_id}")
    
    @task(2)
    def search_products(self):
        """Search for products"""
        keyword = random.choice(SEARCH_KEYWORDS)
        self.client.get(f"/api/search?q={keyword}")
    
    @task(1)
    def view_product_and_interact(self):
        """View product and create view interaction"""
        if PRODUCT_IDS and hasattr(self, 'token'):
            product_id = random.choice(PRODUCT_IDS)
            # View product
            self.client.get(f"/api/products/{product_id}")
            # Create view interaction
            self.client.post(
                "/api/interactions",
                json={"productId": product_id, "type": "view"}
            )
    
    @task(1)
    def like_product(self):
        """Like a product"""
        if PRODUCT_IDS and hasattr(self, 'token'):
            product_id = random.choice(PRODUCT_IDS)
            self.client.post(
                "/api/interactions",
                json={"productId": product_id, "type": "like"}
            )
    
    @task(1)
    def get_recommendations(self):
        """Get personalized recommendations"""
        if hasattr(self, 'token'):
            self.client.get("/api/recommendations/me?limit=10")
    
    @task(1)
    def get_interaction_history(self):
        """Get user's interaction history"""
        if hasattr(self, 'token'):
            self.client.get("/api/interactions/me")
    
    @task(1)
    def purchase_product(self):
        """Simulate a purchase"""
        if PRODUCT_IDS and hasattr(self, 'token'):
            product_id = random.choice(PRODUCT_IDS)
            self.client.post(
                "/api/interactions",
                json={"productId": product_id, "type": "purchase"}
            )
    
    @task(1)
    def rate_product(self):
        """Rate a product"""
        if PRODUCT_IDS and hasattr(self, 'token'):
            product_id = random.choice(PRODUCT_IDS)
            rating = random.randint(1, 5)
            self.client.post(
                "/api/interactions",
                json={
                    "productId": product_id,
                    "type": "rating",
                    "ratingValue": rating
                }
            )


class BrowsingUser(HttpUser):
    """Lightweight user that only browses (no auth required)"""
    wait_time = between(2, 5)
    weight = 2  # 2x more browsing users than authenticated users
    
    @task(5)
    def browse_products(self):
        page = random.randint(1, 3)
        self.client.get(f"/api/products?page={page}&limit=20")
    
    @task(3)
    def view_product(self):
        if PRODUCT_IDS:
            product_id = random.choice(PRODUCT_IDS)
            self.client.get(f"/api/products/{product_id}")
    
    @task(2)
    def search_products(self):
        keyword = random.choice(SEARCH_KEYWORDS)
        self.client.get(f"/api/search?q={keyword}")

