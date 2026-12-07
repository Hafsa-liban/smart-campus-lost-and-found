USE lost_and_found;

SET @keyword     = 'phone';
SET @category_id = NULL;
SET @location    = NULL;
SET @date_from   = NULL;
SET @date_to     = NULL;

SELECT f.id, f.title, f.description, c.name AS category,
       f.location_found, f.date_found, f.current_location, f.status
FROM found_items f
JOIN categories c ON c.id = f.category_id
WHERE f.status = 'unclaimed'
  AND (@keyword     IS NULL OR f.title LIKE CONCAT('%', @keyword, '%')
                            OR f.description LIKE CONCAT('%', @keyword, '%'))
  AND (@category_id IS NULL OR f.category_id = @category_id)
  AND (@location    IS NULL OR f.location_found LIKE CONCAT('%', @location, '%'))
  AND (@date_from   IS NULL OR f.date_found >= @date_from)
  AND (@date_to     IS NULL OR f.date_found <  @date_to + INTERVAL 1 DAY)
ORDER BY f.date_found DESC;

SET @keyword     = 'keys';
SET @category_id = NULL;
SET @location    = NULL;
SET @date_from   = NULL;
SET @date_to     = NULL;

SELECT l.id, l.title, l.description, c.name AS category,
       l.location_lost, l.date_lost, l.status
FROM lost_items l
JOIN categories c ON c.id = l.category_id
WHERE l.status = 'open'
  AND (@keyword     IS NULL OR l.title LIKE CONCAT('%', @keyword, '%')
                            OR l.description LIKE CONCAT('%', @keyword, '%'))
  AND (@category_id IS NULL OR l.category_id = @category_id)
  AND (@location    IS NULL OR l.location_lost LIKE CONCAT('%', @location, '%'))
  AND (@date_from   IS NULL OR l.date_lost >= @date_from)
  AND (@date_to     IS NULL OR l.date_lost <  @date_to + INTERVAL 1 DAY)
ORDER BY l.date_lost DESC;

SET @keyword = 'card';

SELECT 'found' AS type, f.id, f.title, c.name AS category,
       f.location_found AS location, f.date_found AS item_date
FROM found_items f
JOIN categories c ON c.id = f.category_id
WHERE f.status = 'unclaimed'
  AND (f.title LIKE CONCAT('%', @keyword, '%') OR f.description LIKE CONCAT('%', @keyword, '%'))
UNION ALL
SELECT 'lost' AS type, l.id, l.title, c.name,
       l.location_lost, l.date_lost
FROM lost_items l
JOIN categories c ON c.id = l.category_id
WHERE l.status = 'open'
  AND (l.title LIKE CONCAT('%', @keyword, '%') OR l.description LIKE CONCAT('%', @keyword, '%'))
ORDER BY item_date DESC;

SET @lost_item_id = 1;

SELECT f.id AS found_id, f.title, f.description, f.location_found,
       f.date_found, f.current_location,
       (f.location_found = l.location_lost) AS same_location
FROM lost_items l
JOIN found_items f
  ON  f.category_id = l.category_id
  AND f.status      = 'unclaimed'
  AND f.date_found >= DATE(l.date_lost)
  AND f.date_found <  l.date_lost + INTERVAL 30 DAY
WHERE l.id = @lost_item_id
ORDER BY same_location DESC, f.date_found ASC;

SELECT id, name FROM categories ORDER BY name;
