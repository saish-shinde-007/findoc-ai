'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../utils/supabase'

export default function Dashboard() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        async function getUser() {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
            setLoading(false)
        }
        getUser()
    }, [])

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0])
        }
    }

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            alert('Please select a file to upload.');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('document', file);

            // Append the user ID to the form data
            if (user) {
                formData.append('userId', user.id);
            } else {
                throw new Error('User not logged in.');
            }

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Upload failed.');
            }

            const result = await response.json();
            console.log('Upload successful:', result);
            alert('File uploaded successfully! Analysis will begin shortly.');

            // Clear the file state after a successful upload
            setFile(null);

        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Error uploading file: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return <div className="text-center mt-10">Loading...</div>
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Welcome, {user?.email}!</h1>
                <button
                    onClick={() => supabase.auth.signOut()}
                    className="px-4 py-2 text-white bg-red-500 rounded-md hover:bg-red-600"
                >
                    Log Out
                </button>
            </div>

            <div className="bg-white rounded-lg shadow p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Upload a Document</h2>
                <form onSubmit={handleFileUpload} className="space-y-4">
                    <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        className="w-full text-gray-700"
                    />
                    <button
                        type="submit"
                        disabled={!file || uploading}
                        className={`w-full px-4 py-2 text-white rounded-md ${
                            !file || uploading ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'
                        }`}
                    >
                        {uploading ? 'Uploading...' : 'Analyze Document'}
                    </button>
                </form>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Your Documents</h2>
                <p>This is where your analyzed financial documents will appear.</p>
            </div>
        </div>
    )
}
