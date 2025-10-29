-- JJ Mobile MySQL schema and seed

-- Create database (safe if exists)
CREATE DATABASE IF NOT EXISTS `jjmobile` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `jjmobile`;

-- Products table
CREATE TABLE IF NOT EXISTS `products` (
  `id` BIGINT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `brand` VARCHAR(100) NOT NULL,
  `price` INT NOT NULL,
  `original_price` INT NOT NULL,
  `image` TEXT NOT NULL,
  `rating` FLOAT DEFAULT 0,
  `reviews` INT DEFAULT 0,
  `features` TEXT,
  `discount` INT DEFAULT 0,
  `category` VARCHAR(50) NOT NULL,
  `stock` INT DEFAULT 0,
  `is_custom` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Helpful indexes
CREATE INDEX IF NOT EXISTS `idx_products_category` ON `products` (`category`);
CREATE INDEX IF NOT EXISTS `idx_products_brand` ON `products` (`brand`);
CREATE INDEX IF NOT EXISTS `idx_products_price` ON `products` (`price`);

-- Seed default catalog (idempotent)
INSERT INTO `products` (`id`,`name`,`brand`,`price`,`original_price`,`image`,`rating`,`reviews`,`features`,`discount`,`category`,`stock`,`is_custom`)
VALUES
(1,'iPhone 15 Pro Max','Apple',159900,179900,'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop',4.8,1250,'["256GB","Titanium","A17 Pro","5G"]',11,'smartphones',25,0),
(2,'Samsung Galaxy S24 Ultra','Samsung',129999,149999,'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop',4.7,980,'["512GB","S Pen","200MP Camera","5G"]',13,'smartphones',30,0),
(3,'OnePlus 12','OnePlus',64999,74999,'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',4.6,756,'["256GB","Snapdragon 8 Gen 3","100W Charging","5G"]',13,'smartphones',40,0),
(4,'Google Pixel 8 Pro','Google',106999,119999,'https://images.pexels.com/photos/9956763/pexels-photo-9956763.jpeg?w=400&h=400&fit=crop',4.5,542,'["256GB","Tensor G3","AI Camera","5G"]',11,'smartphones',20,0),
(5,'Xiaomi 14 Pro','Xiaomi',79999,89999,'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',4.4,892,'["512GB","Snapdragon 8 Gen 3","120W Charging","5G"]',11,'smartphones',35,0),
(6,'Nothing Phone (2a)','Nothing',25999,29999,'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop',4.3,1124,'["256GB","Dimensity 7200 Pro","Glyph Interface","5G"]',13,'smartphones',50,0),
(7,'AirPods Pro (2nd Gen)','Apple',26900,29900,'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop',4.8,2340,'["Active Noise Cancellation","Spatial Audio","MagSafe Case","6 Hours Battery"]',10,'airpods',60,0),
(8,'AirPods (3rd Gen)','Apple',19900,22900,'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop',4.6,1890,'["Spatial Audio","MagSafe Case","6 Hours Battery","Sweat Resistant"]',13,'airpods',70,0),
(9,'AirPods Max','Apple',59900,64900,'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop',4.7,567,'["Premium Build","Active Noise Cancellation","Spatial Audio","20 Hours Battery"]',8,'airpods',15,0),
(10,'Sony WF-1000XM4','Sony',19990,24990,'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',4.5,1456,'["Industry Leading ANC","LDAC Support","8 Hours Battery","IPX4"]',20,'airpods',80,0),
(11,'20W USB‑C Power Adapter','Apple',1599,1990,'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F109a1a511b214cbf8ad40afeefbf09d5?format=webp&width=800',4.6,1542,'["20W Fast Charging","USB‑C","Overheat Protection"]',20,'accessories',200,0),
(12,'Adjustable Mobile Stand','Universal',799,999,'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2Fd11f2037975d439d86b0fd6ffcb0f901?format=webp&width=800',4.4,876,'["Aluminium","Foldable","Multi‑angle"]',20,'accessories',150,0),
(13,'Qi Wireless Charging Pad','Universal',1999,2499,'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F2fc0cf8c311241639f607cfcc95e58f1?format=webp&width=800',4.5,645,'["10W/15W","Type‑C","LED Indicator"]',20,'accessories',120,0)
ON DUPLICATE KEY UPDATE
  `name`=VALUES(`name`),
  `brand`=VALUES(`brand`),
  `price`=VALUES(`price`),
  `original_price`=VALUES(`original_price`),
  `image`=VALUES(`image`),
  `rating`=VALUES(`rating`),
  `reviews`=VALUES(`reviews`),
  `features`=VALUES(`features`),
  `discount`=VALUES(`discount`),
  `category`=VALUES(`category`),
  `stock`=VALUES(`stock`),
  `is_custom`=VALUES(`is_custom`);
