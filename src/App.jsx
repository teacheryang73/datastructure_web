import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import ChapterPage from './pages/ChapterPage.jsx';
import TeacherPage from './pages/TeacherPage.jsx';
import PlaygroundPage from './pages/PlaygroundPage.jsx';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="chapter/:chapterId" element={<ChapterPage />} />
          <Route path="playground" element={<PlaygroundPage />} />
          <Route path="teacher" element={<TeacherPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
