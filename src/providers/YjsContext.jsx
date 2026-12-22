/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from 'react';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { SERVER_WS_URL } from '../config.js';

export const SharedDocContext = createContext(null);

export const YjsProvider = ({ roomId, currentUser, children }) => {
    const [sharedDoc, setSharedDoc] = useState(null);
    const [users, setUsers] = useState([]);
    const [connectionError, setConnectionError] = useState('');

    useEffect(() => {
        console.log(`Initializing Yjs context for room: ${roomId}`);
        let active = true;
        let sharedProvider;
        let sDoc;
        setSharedDoc(null);
        setConnectionError('');

        const requestTicket = async () => {
            const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/ticket`, {
                method: 'POST',
                credentials: 'include'
            });
            let data;
            try {
                data = await response.json();
            } catch {
                throw new Error('Unable to read the room ticket response.');
            }
            if (!response.ok || typeof data.ticket !== 'string') {
                throw new Error(data.message || 'Unable to join this room.');
            }
            return data.ticket;
        };

        sDoc = new Y.Doc();
        sharedProvider = new HocuspocusProvider({
            url: `${SERVER_WS_URL}/yjs`,
            name: `room-${roomId}-shared`,
            document: sDoc,
            token: requestTicket,
            onAuthenticationFailed: ({ reason }) => {
                console.error('Hocuspocus room authentication failed:', reason);
                if (active) setConnectionError('Room authentication failed. Return to the dashboard and try again.');
            }
        });
        sharedProvider.awareness.setLocalStateField('user', {
            name: currentUser.displayName || currentUser.firstName,
            color: '#' + Math.floor(Math.random() * 16777215).toString(16),
            avatarUrl: currentUser.avatarUrl || ''
        });

        const updateUsers = () => {
            const states = Array.from(sharedProvider.awareness.getStates().values());
            const activeUsers = states
                .filter(state => state.user)
                .map(state => state.user);
            setUsers(activeUsers);
        };
        sharedProvider.awareness.on('change', updateUsers);
        setSharedDoc(sDoc);

        return () => {
            active = false;
            console.log(`Cleaning up Yjs Providers and Documents for room: ${roomId}`);
            sharedProvider?.destroy();
            sDoc?.destroy();
        };
    }, [roomId, currentUser]);

    if (connectionError) {
        return (
            <div className="auth-page-wrapper loading-state">
                <p role="alert">{connectionError}</p>
            </div>
        );
    }

    if (!sharedDoc) {
        return (
            <div className="auth-page-wrapper loading-state">
                <div className="spinner" style={{ borderTopColor: '#c084fc', width: '48px', height: '48px' }}></div>
            </div>
        );
    }

    return (
        <SharedDocContext.Provider value={{ doc: sharedDoc, users }}>
            {children}
        </SharedDocContext.Provider>
    );
};
