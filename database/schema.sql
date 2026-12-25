CREATE TABLE IF NOT EXISTS categories(id SERIAL PRIMARY KEY,name TEXT NOT NULL,slug TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS products(id SERIAL PRIMARY KEY,category_id INT REFERENCES categories,name TEXT NOT NULL,price INT CHECK(price>0),stock INT CHECK(stock>=0),description TEXT,image TEXT,video TEXT,active BOOLEAN DEFAULT true);
CREATE TABLE IF NOT EXISTS orders(id SERIAL PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,method TEXT,status TEXT,total INT,ref TEXT,created TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS order_items(order_id INT REFERENCES orders,product_id INT REFERENCES products,qty INT,price INT);
