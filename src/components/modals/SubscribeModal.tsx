'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { addNewsletterSubscription } from '@/lib/blog/newsletter';

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubscribeModal({ isOpen, onClose }: SubscribeModalProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await addNewsletterSubscription(email, 'header-subscribe');
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
        setEmail('');
      }, 2000);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Subscription failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="grid md:grid-cols-2">
          <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-teal-400 to-teal-600 p-8">
            <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-white/10" />

            <div className="relative z-10 text-center">
              <h3 className="mb-2 text-2xl font-bold text-white">
                You&apos;ve got a friend in this battle.
              </h3>
              <p className="text-sm text-white/90">Join our community</p>
            </div>
          </div>

          <div className="relative p-8">
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 text-gray-400 transition-colors hover:text-gray-600"
              aria-label="Close modal"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="mt-4">
              <h2 className="mb-4 text-3xl font-bold text-gray-900">Stay Connected</h2>
              <p className="mb-6 leading-relaxed text-gray-600">
                Get the latest news, stories, and updates from Scriband.
              </p>

              {isSuccess ? (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
                  <p className="font-semibold text-green-800">Successfully subscribed!</p>
                  <p className="mt-1 text-sm text-green-600">Welcome to Scriband</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error ? (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      {error}
                    </p>
                  ) : null}
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-lg bg-teal-600 py-3 text-lg font-bold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
                  >
                    {isSubmitting ? 'SUBSCRIBING...' : 'SUBSCRIBE'}
                  </button>

                  <p className="text-xs leading-relaxed text-gray-500">
                    Your privacy is important to us. Any information you provide may be stored on
                    servers outside the EU.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
