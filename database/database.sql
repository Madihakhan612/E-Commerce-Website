CREATE TABLE users(id serial PRIMARY KEY,name text NOT NULL,email text UNIQUE NOT NULL,password_hash text NOT NULL,role text NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')),created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE categories(id serial PRIMARY KEY,name text UNIQUE NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE products(id serial PRIMARY KEY,category_id int NOT NULL REFERENCES categories, name text NOT NULL,description text NOT NULL,price_cents int NOT NULL CHECK(price_cents BETWEEN 1 AND 100000000),stock int NOT NULL CHECK(stock>=0),image text NOT NULL,rating numeric(2,1) NOT NULL DEFAULT 0 CHECK(rating BETWEEN 0 AND 5),featured boolean NOT NULL DEFAULT false,offer boolean NOT NULL DEFAULT false,active boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE cart_items(user_id int REFERENCES users ON DELETE CASCADE,product_id int REFERENCES products,quantity int NOT NULL CHECK(quantity BETWEEN 1 AND 99),created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(user_id,product_id));
CREATE TABLE orders(id serial PRIMARY KEY,user_id int NOT NULL REFERENCES users,name text NOT NULL,email text NOT NULL,phone text NOT NULL,address text NOT NULL,total_cents bigint NOT NULL CHECK(total_cents>0),status text NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Processing','Shipped','Delivered')),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE order_items(id serial PRIMARY KEY,order_id int NOT NULL REFERENCES orders ON DELETE CASCADE,product_id int REFERENCES products,name text NOT NULL,price_cents int NOT NULL CHECK(price_cents>0),quantity int NOT NULL CHECK(quantity>0));
CREATE TABLE contact_messages(id serial PRIMARY KEY,name text NOT NULL,email text NOT NULL,message text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE newsletter_subscribers(id serial PRIMARY KEY,email text UNIQUE NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX orders_user ON orders(user_id,created_at DESC);
CREATE INDEX items_order ON order_items(order_id);
CREATE INDEX products_category ON products(category_id);
INSERT INTO categories(name) VALUES ('Tech'),('Everyday'),('Home');
INSERT INTO products(category_id,name,description,price_cents,stock,image,rating,featured,offer) VALUES
(1,'Studio Wireless','Over-ear wireless headphones for focused listening.',12900,34,'/products/headphones.jpg',4.8,true,false),
(2,'City Carry','A streamlined backpack for commutes and weekends.',6900,18,'/products/bag.jpg',4.6,true,true),
(3,'Still Time','A minimal timepiece with a quiet, versatile design.',8900,24,'/products/watch.jpg',4.7,true,false),
(2,'Daybreak Runner','Lightweight everyday sneakers with a cushioned sole.',7900,30,'/products/shoes.jpg',4.5,false,true),
(1,'Frame Camera','A compact camera for documenting everyday details.',24900,9,'/products/camera.jpg',4.9,false,false),
(3,'Morning Ritual','A simple ceramic mug for slow mornings.',1900,42,'/products/mug.jpg',4.4,false,false);
