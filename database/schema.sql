-- PostgreSQL Database Schema for Code Tutorial Automator

CREATE DATABASE tutorial_automator;

\c tutorial_automator;

-- Repositories table
CREATE TABLE repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    url VARCHAR(500) NOT NULL,
    name VARCHAR(200),
    description TEXT,
    languages TEXT[],
    analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    structure JSONB,
    commits JSONB
);

-- Tutorials table
CREATE TABLE tutorials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    repository_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
    title VARCHAR(300) NOT NULL,
    overview TEXT,
    steps JSONB NOT NULL,
    duration INTEGER, -- in seconds
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Videos table
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutorial_id UUID REFERENCES tutorials(id) ON DELETE CASCADE,
    file_path VARCHAR(500),
    duration INTEGER, -- in seconds
    frames_count INTEGER,
    status VARCHAR(50) DEFAULT 'processing', -- processing, completed, failed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Tutorial steps table (normalized)
CREATE TABLE tutorial_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutorial_id UUID REFERENCES tutorials(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    code TEXT,
    language VARCHAR(50),
    highlights JSONB,
    duration INTEGER, -- in seconds
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_repositories_url ON repositories(url);
CREATE INDEX idx_tutorials_repository_id ON tutorials(repository_id);
CREATE INDEX idx_videos_tutorial_id ON videos(tutorial_id);
CREATE INDEX idx_tutorial_steps_tutorial_id ON tutorial_steps(tutorial_id);
CREATE INDEX idx_tutorial_steps_step_number ON tutorial_steps(tutorial_id, step_number);

-- Sample data for testing
INSERT INTO repositories (url, name, description, languages) VALUES 
('https://github.com/facebook/react', 'React', 'A declarative, efficient, and flexible JavaScript library for building user interfaces.', ARRAY['javascript', 'typescript']),
('https://github.com/microsoft/vscode', 'VS Code', 'Visual Studio Code - Open Source', ARRAY['typescript', 'javascript']),
('https://github.com/nodejs/node', 'Node.js', 'Node.js JavaScript runtime', ARRAY['javascript', 'c++']);