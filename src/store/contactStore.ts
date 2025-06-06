import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Contact, ContactList, GeneratedEmail, EmailGenerationParams } from '../types';
import { generateEmail } from '../services/api';

interface ContactState {
  lists: ContactList[];
  emails: Record<string, GeneratedEmail>;
  userCompanyProfile: string;
  userProfile: string;
  
  // List actions
  createList: (name: string, description: string) => string;
  updateList: (id: string, data: Partial<ContactList>) => void;
  deleteList: (id: string) => void;
  getList: (id: string) => ContactList | undefined;
  
  // Contact actions
  addContactsToList: (listId: string, contacts: Contact[]) => void;
  updateContact: (listId: string, contactId: string, data: Partial<Contact>) => void;
  deleteContact: (listId: string, contactId: string) => void;
  
  // Email actions
  generateEmails: (listId: string, contactIds: string[]) => Promise<void>;
  updateEmailParams: (contactId: string, params: Partial<EmailGenerationParams>) => void;
  regenerateEmail: (contactId: string) => Promise<void>;
  
  // User profile actions
  setUserProfile: (profile: string) => void;
  setUserCompanyProfile: (profile: string) => void;
}

export const useContactStore = create<ContactState>()(
  persist(
    (set, get) => ({
      lists: [],
      emails: {},
      userCompanyProfile: '',
      userProfile: '',
      
      createList: (name, description) => {
        const id = `list-${Date.now()}`;
        set((state) => ({
          lists: [
            ...state.lists,
            {
              id,
              name,
              description,
              createdAt: new Date().toISOString(),
              contacts: [],
            },
          ],
        }));
        return id;
      },
      
      updateList: (id, data) => {
        set((state) => ({
          lists: state.lists.map((list) =>
            list.id === id ? { ...list, ...data } : list
          ),
        }));
      },
      
      deleteList: (id) => {
        set((state) => ({
          lists: state.lists.filter((list) => list.id !== id),
        }));
      },
      
      getList: (id) => {
        return get().lists.find((list) => list.id === id);
      },
      
      addContactsToList: (listId, contacts) => {
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: [...list.contacts, ...contacts],
              };
            }
            return list;
          }),
        }));
      },
      
      updateContact: (listId, contactId, data) => {
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: list.contacts.map((contact) =>
                  contact.id === contactId ? { ...contact, ...data } : contact
                ),
              };
            }
            return list;
          }),
        }));
      },
      
      deleteContact: (listId, contactId) => {
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                contacts: list.contacts.filter((contact) => contact.id !== contactId),
              };
            }
            return list;
          }),
        }));
      },
      
      generateEmails: async (listId, contactIds) => {
        const { lists, userCompanyProfile, userProfile } = get();
        
        // Add validation for user profiles
        if (!userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before generating emails');
        }
        
        if (!userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before generating emails');
        }
        
        const list = lists.find((l) => l.id === listId);
        
        if (!list) return;
        
        const selectedContacts = list.contacts.filter((contact) => 
          contactIds.includes(contact.id)
        );
        
        for (const contact of selectedContacts) {
          const params: EmailGenerationParams = {
            userCompanyProfile,
            userProfile,
            prospectName: contact.name,
            prospectProfile: contact.profile,
            prospectCompany: contact.company,
            prospectEmail: contact.email,
            prospectNotes: contact.notes,
            prospectRole: contact.role,
          };
          
          try {
            const emailContent = await generateEmail(params);
            
            set((state) => ({
              emails: {
                ...state.emails,
                [contact.id]: {
                  contactId: contact.id,
                  emailContent,
                  lastGeneratedAt: new Date().toISOString(),
                  parameters: params,
                },
              },
            }));
          } catch (error) {
            throw new Error(`Failed to generate email for ${contact.name}: ${error.message}`);
          }
        }
      },
      
      updateEmailParams: (contactId, params) => {
        set((state) => {
          const existingEmail = state.emails[contactId];
          if (!existingEmail) return state;
          
          return {
            emails: {
              ...state.emails,
              [contactId]: {
                ...existingEmail,
                parameters: {
                  ...existingEmail.parameters,
                  ...params,
                },
              },
            },
          };
        });
      },
      
      regenerateEmail: async (contactId) => {
        const { emails, userCompanyProfile, userProfile } = get();
        
        // Add validation for user profiles
        if (!userProfile.trim()) {
          throw new Error('Please set up your personal profile in Settings before regenerating emails');
        }
        
        if (!userCompanyProfile.trim()) {
          throw new Error('Please set up your company profile in Settings before regenerating emails');
        }
        
        const emailData = emails[contactId];
        
        if (!emailData) return;
        
        try {
          const emailContent = await generateEmail(emailData.parameters);
          
          set((state) => ({
            emails: {
              ...state.emails,
              [contactId]: {
                ...emailData,
                emailContent,
                lastGeneratedAt: new Date().toISOString(),
              },
            },
          }));
        } catch (error) {
          throw new Error(`Failed to regenerate email: ${error.message}`);
        }
      },
      
      setUserProfile: (profile) => {
        set({ userProfile: profile });
      },
      
      setUserCompanyProfile: (profile) => {
        set({ userCompanyProfile: profile });
      },
    }),
    {
      name: 'contact-email-storage',
    }
  )
);