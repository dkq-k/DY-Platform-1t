-- Add class_password column to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS class_password TEXT;

-- Add comment explaining the column
COMMENT ON COLUMN posts.class_password IS 'Password set by teacher to restrict access to specific class posts';
