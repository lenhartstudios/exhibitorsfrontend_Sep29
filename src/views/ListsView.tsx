import React, { useState } from 'react';
import { Plus, FileSpreadsheet } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import CreateListModal from '../components/lists/CreateListModal';
import ListCard from '../components/lists/ListCard';

const ListsView: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { lists, deleteList } = useContactStore();
  
  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Contact Lists</h1>
          <Button 
            leftIcon={<Plus size={16} />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            New List
          </Button>
        </div>
        
        {lists.length === 0 ? (
          <div className="bg-white rounded-lg border shadow-sm p-8 text-center">
            <FileSpreadsheet size={40} className="mx-auto mb-3 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No lists created yet</h3>
            <p className="text-gray-500 mb-4">
              Create your first contact list to get started
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              Create List
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lists.map(list => (
              <ListCard 
                key={list.id} 
                list={list} 
                onDelete={deleteList}
              />
            ))}
          </div>
        )}
      </div>
      
      <CreateListModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </AppLayout>
  );
};

export default ListsView;