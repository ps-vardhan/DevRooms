import React from 'react';
import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';
import { ResizableCardWrapper, DevroomCard } from '../ui/DevroomCard.jsx';

export default function CanvasWorkspace({ sharedDoc, canvasCleanupRef }) {
    return (
        <ResizableCardWrapper style={{ padding: '0 0 5px 0' }}>
            <DevroomCard 
                title="Right Top Panel"
                subtitle="Secondary utility control modules."
                name="Canvas"
                icon='<i class="fa-solid fa-paintbrush"></i>'
                color="#ef4444"
                fontSize="20px"
            >
                <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                     <Tldraw
                         onMount={(editor) => {
                             editor.selectAll();
                             if (sharedDoc) {
                                 const yStoreMap = sharedDoc.getMap('tldraw-store');
                                 const initialRecords = Array.from(yStoreMap.values());
                                 if (initialRecords.length > 0) {
                                     editor.store.mergeRemoteChanges(() => {
                                         editor.store.put(initialRecords);
                                     });
                                 }
                                 const handleYjsUpdate = (event) => {
                                     editor.store.mergeRemoteChanges(() => {
                                         event.changes.keys.forEach((change, key) => {
                                             if (change.action === 'add' || change.action === 'update') {
                                                 const record = yStoreMap.get(key);
                                                 if (record) {
                                                     editor.store.put([record]);
                                                 }
                                             } else if (change.action === 'delete') {
                                                 editor.store.remove([key]);
                                             }
                                         });
                                     });
                                 };
                                 yStoreMap.observe(handleYjsUpdate);
                                 const cleanupStoreListen = editor.store.listen((entry) => {
                                     if (entry.source !== 'user') return;
                                     sharedDoc.transact(() => {
                                         Object.entries(entry.changes.added).forEach(([id, record]) => {
                                             yStoreMap.set(id, record);
                                         });
                                         Object.entries(entry.changes.updated).forEach(([id, [, to]]) => {
                                             yStoreMap.set(id, to);
                                         });
                                         Object.keys(entry.changes.removed).forEach((id) => {
                                             yStoreMap.delete(id);
                                         });
                                     });
                                 }, { source: 'user', scope: 'all' });
                                 canvasCleanupRef.current = () => {
                                     yStoreMap.unobserve(handleYjsUpdate);
                                     cleanupStoreListen();
                                 };
                             }
                         }}
                     />
                </div>
            </DevroomCard>
        </ResizableCardWrapper>
    );
}
