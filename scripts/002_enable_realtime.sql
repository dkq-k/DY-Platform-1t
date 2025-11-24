-- Enable realtime for posts table
ALTER PUBLICATION supabase_realtime ADD TABLE posts;

-- Enable realtime for comments table
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
