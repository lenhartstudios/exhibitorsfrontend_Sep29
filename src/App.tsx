import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './views/Dashboard';
import ListsView from './views/ListsView';
import ContactsView from './views/ContactsView';
import AllContactsView from './views/AllContactsView';
import EmailsView from './views/EmailsView';
import AllEmailsView from './views/AllEmailsView';
import SettingsView from './views/SettingsView';
import FeatureTestsView from './views/FeatureTestsView';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/lists" element={<ListsView />} />
      <Route path="/contacts" element={<AllContactsView />} />
      <Route path="/contacts/:listId" element={<ContactsView />} />
      <Route path="/emails" element={<AllEmailsView />} />
      <Route path="/emails/:listId" element={<EmailsView />} />
      <Route path="/feature-tests" element={<FeatureTestsView />} />
      <Route path="/settings" element={<SettingsView />} />
      <Route path="*" element={<Navigate to="/\" replace />} />
    </Routes>
  );
}

export default App;