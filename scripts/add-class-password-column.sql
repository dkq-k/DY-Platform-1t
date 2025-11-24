-- Add class_password column to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS class_password TEXT;

-- Add comment to explain the column
COMMENT ON COLUMN posts.class_password IS 'Optional password to protect post access';
