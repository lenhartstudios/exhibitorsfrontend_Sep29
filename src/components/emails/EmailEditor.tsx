import React, { useState, useEffect } from 'react';
import { X, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';
import { useContactStore } from '../../store/contactStore';
import { Contact, GeneratedEmail } from '../../types';
import Spinner from '../ui/Spinner';
import toast from 'react-hot-toast';
import { useAuth } from '@clerk/clerk-react';

interface EmailEditorProps {
  contact: Contact;
  emailData: GeneratedEmail;
  onClose: () => void;
}

// const EMAIL_TONES = {
//   'Formal': 'PROFESSIONAL',
//   'Casual': 'CASUAL',
// }

const EmailEditor: React.FC<EmailEditorProps> = ({ contact, emailData, onClose }) => {
  const [tone, setTone] = useState<'Formal' | 'Casual' | 'Pirate'>(emailData.data.parameters.tone || 'Formal');
  const [phrasesToInclude, setPhrasesToInclude] = useState<string>(
    emailData.data.parameters.phrasesToInclude?.join(', ') || '',
  );
  const [phrasesToExclude, setPhrasesToExclude] = useState<string>(
    emailData.data.parameters.phrasesToExclude?.join(', ') || '',
  );
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getToken } = useAuth();
  const { updateEmailParams, regenerateEmail, setTokenGetter } = useContactStore();

  // Set the token getter in the store
  useEffect(() => {
    setTokenGetter(getToken);
  }, [getToken, setTokenGetter]);

  const handleRegenerate = async () => {
    updateEmailParams(contact.id, {
      tone,
      phrasesToInclude: phrasesToInclude
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      phrasesToExclude: phrasesToExclude
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
    });

    setIsRegenerating(true);
    setError(null);

    const REGENERATE_EMAIL_RETRY_ATTEMPTS = 2;

    const regenerateEmailRetryQueue: [Contact, number][] = [];
    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      await regenerateEmail(contact.id);
      toast.success('Email regenerated successfully for ' + contact.name);
    } catch (error) {
      regenerateEmailRetryQueue.push([contact, REGENERATE_EMAIL_RETRY_ATTEMPTS]);
      console.error('Failed to regenerate email:', error);
      setError(error instanceof Error ? error.message : 'Failed to regenerate email');
      toast.error('Failed to regenerate email');
    } finally {
      setIsRegenerating(false);
    }

    while (regenerateEmailRetryQueue.length > 0) {
      const retryItem = regenerateEmailRetryQueue.shift();
      if (!retryItem) continue;
      const [contact, retriesLeft] = retryItem;
      console.log('retrying regenerate email for contact:', contact.name);
      console.log('retry attempts left:', retriesLeft);
      if (retriesLeft > 0) {
        try {
          await new Promise((resolve) => setTimeout(resolve, 250));
          await regenerateEmail(contact.id);
          toast.success('Email regenerated successfully for ' + contact.name);
        } catch (error) {
          console.error('Failed to regenerate email:', error);
          regenerateEmailRetryQueue.push([contact, retriesLeft - 1]);
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl h-[80vh] flex flex-col relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-lg font-medium">Edit Email for {contact.name}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
          <div className="md:col-span-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tone</label>
              <div className="space-y-2">
                {(['Formal', 'Casual', 'Pirate'] as const).map((option) => (
                  <label key={option} className="flex items-center">
                    <input
                      type="radio"
                      name="tone"
                      value={option}
                      checked={tone === option}
                      onChange={() => setTone(option)}
                      className="h-4 w-4 text-primary focus:ring-primary"
                    />
                    <span className="ml-2 text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="phrasesToInclude" className="block text-sm font-medium text-gray-700 mb-1">
                Phrases to Include
              </label>
              <textarea
                id="phrasesToInclude"
                value={phrasesToInclude}
                onChange={(e) => setPhrasesToInclude(e.target.value)}
                placeholder="Enter phrases separated by commas"
                rows={3}
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">Separate phrases with commas</p>
            </div>

            <div>
              <label htmlFor="phrasesToExclude" className="block text-sm font-medium text-gray-700 mb-1">
                Phrases to Exclude
              </label>
              <textarea
                id="phrasesToExclude"
                value={phrasesToExclude}
                onChange={(e) => setPhrasesToExclude(e.target.value)}
                placeholder="Enter phrases separated by commas"
                rows={3}
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">Separate phrases with commas</p>
            </div>

            {error && (
              <div className="p-3 bg-error/10 border border-error/20 rounded-md text-error text-sm">{error}</div>
            )}

            <Button
              onClick={handleRegenerate}
              isLoading={isRegenerating}
              leftIcon={<RefreshCw size={16} />}
              className="w-full"
            >
              Regenerate Email
            </Button>
          </div>

          <div className="md:col-span-2 bg-gray-50 rounded-lg p-4 overflow-auto max-h-[50vh] md:max-h-[60vh]">
            <div className="bg-white rounded border p-4 shadow-sm min-h-[300px]">
              {isRegenerating ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <Spinner className="mb-3" />
                  <p className="text-gray-500">Generating your email...</p>
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-sans">{emailData.data.emailContent.data.body}</pre>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
              <span>Generated {new Date(emailData.data.lastGeneratedAt).toLocaleString()}</span>
              <span>{tone} tone</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailEditor;
