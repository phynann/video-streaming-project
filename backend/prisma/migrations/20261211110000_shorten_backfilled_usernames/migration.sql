UPDATE "User"
SET "username" = 'user_' || substr(md5("id"), 1, 27)
WHERE "username" = 'user_' || md5("id");
