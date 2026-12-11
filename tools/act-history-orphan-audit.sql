-- ACT Practice History: a read-only check for saved scores left with no code (Codex review 2, 2E-01).
-- Before plugin version 1.6.5, a score saved at the moment its code was deleted could stay in the database with no code.
-- No one can open such a score, and the daily purge does not reach it.
--
-- Run these in phpMyAdmin (WordPress.com: Settings > Hosting Configuration > Open phpMyAdmin) on the site's database.
-- They only read. If the site's table prefix is not wp_, change wp_ in both table names.
-- Once 1.6.5 is installed, Tools > ACT Practice History shows the same count and can delete them.

-- How many scores have no code, and under how many codes.
SELECT COUNT(*) AS scores_with_no_code, COUNT(DISTINCT a.code) AS codes
FROM wp_zsa_act_attempts a
LEFT JOIN wp_zsa_act_codes c ON c.code = a.code
WHERE c.code IS NULL;

-- When they were saved (oldest and newest), to see whether they come from a delete or a purge.
SELECT MIN(a.created_at) AS oldest, MAX(a.created_at) AS newest
FROM wp_zsa_act_attempts a
LEFT JOIN wp_zsa_act_codes c ON c.code = a.code
WHERE c.code IS NULL;
