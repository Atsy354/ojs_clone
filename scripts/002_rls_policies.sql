-- Users table policies
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Super admins can view all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Super admins can update any user"
  ON users FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Journals table policies
CREATE POLICY "Anyone can view journals"
  ON journals FOR SELECT
  USING (true);

CREATE POLICY "Journal admins can update their own journal"
  ON journals FOR UPDATE
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Super admins can delete journals"
  ON journals FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Articles table policies
CREATE POLICY "Anyone can view articles"
  ON articles FOR SELECT
  USING (true);

CREATE POLICY "Authors can insert their own articles"
  ON articles FOR INSERT
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can update their own articles"
  ON articles FOR UPDATE
  USING (author_id = auth.uid() OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('journal_admin', 'super_admin')
  ));

-- Submissions table policies
CREATE POLICY "Authors can view their own submissions"
  ON submissions FOR SELECT
  USING (author_id = auth.uid());

CREATE POLICY "Journal admins and super admins can view all submissions"
  ON submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('journal_admin', 'super_admin')
    )
  );

CREATE POLICY "Authors can create submissions"
  ON submissions FOR INSERT
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can update their own submissions"
  ON submissions FOR UPDATE
  USING (author_id = auth.uid());

-- Reviews table policies
CREATE POLICY "Reviewers can view their own reviews"
  ON reviews FOR SELECT
  USING (reviewer_id = auth.uid());

CREATE POLICY "Article authors can view reviews of their articles"
  ON reviews FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM articles WHERE id = article_id AND author_id = auth.uid()
    )
  );

CREATE POLICY "Journal admins can view all reviews"
  ON reviews FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('journal_admin', 'super_admin')
    )
  );

CREATE POLICY "Reviewers can insert reviews"
  ON reviews FOR INSERT
  WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Reviewers can update their own reviews"
  ON reviews FOR UPDATE
  USING (reviewer_id = auth.uid());
