-- Migration: Add superadmin role
-- Date: 2026-12-15
-- Description: The programme administration (presentations, authors, themes, chairs)
-- moves into the common admin interface /auth/manager and is reserved to this role,
-- replacing the /program-admin portal protected by a shared password.
-- Also already checked by /auth/submissions (delete action).

INSERT IGNORE INTO `roles` (`name`, `description`) VALUES ('superadmin', 'Full access, including programme administration');

INSERT INTO `user_roles` (`user_id`, `role_id`)
SELECT u.id, r.id FROM `users` u JOIN `roles` r ON r.name = 'superadmin'
WHERE u.email = 'bruno@chaves.fr'
  AND NOT EXISTS (SELECT 1 FROM `user_roles` ur WHERE ur.user_id = u.id AND ur.role_id = r.id);
