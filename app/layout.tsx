'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../utils/supabase';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
    const router = useRouter();

    useEffect(() => {
        // Listen for changes in authentication state
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
                // If the user is logged in, redirect them to the dashboard
                router.push('/dashboard');
            } else {
                // If the user is logged out, redirect them to the login page
                router.push('/');
            }
        });

        // Cleanup the listener on component unmount
        return () => {
            if (authListener) authListener.unsubscribe();
        };
    }, [router]);

    return (
        <html lang="en">
        <body className={inter.className}>
        {children}
        </body>
        </html>
    );
}
