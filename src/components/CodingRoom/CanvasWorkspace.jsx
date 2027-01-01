import { Paintbrush } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Tldraw } from "tldraw";
import "tldraw/tldraw.css";
import { DevroomCard, ResizableCardWrapper } from "../ui/DevroomCard.jsx";

const LOCAL_ORIGIN = "tldraw-local";

export default function CanvasWorkspace({
  sharedDoc,
  canvasCleanupRef,
  readOnly,
}) {
  const editorRef = useRef(null);
  const [editorReady, setEditorReady] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateInstanceState({ isReadonly: Boolean(readOnly) });
    }
  }, [readOnly]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !sharedDoc || !editorReady) return;

    const yStoreMap = sharedDoc.getMap("tldraw-store");
    const initialRecords = Array.from(yStoreMap.values()).filter(
      (record) => record && record.id && record.typeName,
    );

    if (initialRecords.length > 0) {
      editor.store.mergeRemoteChanges(() => {
        editor.store.put(initialRecords);
      });
    }

    const handleYjsUpdate = (event) => {
      if (event.transaction.origin === LOCAL_ORIGIN) return;

      editor.store.mergeRemoteChanges(() => {
        event.changes.keys.forEach((change, key) => {
          if (change.action === "add" || change.action === "update") {
            const record = yStoreMap.get(key);
            if (record) {
              editor.store.put([record]);
            }
          } else if (change.action === "delete") {
            editor.store.remove([key]);
          }
        });
      });
    };

    yStoreMap.observe(handleYjsUpdate);

    const cleanupStoreListen = editor.store.listen(
      (entry) => {
        if (entry.source !== "user") return;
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
        }, LOCAL_ORIGIN);
      },
      { source: "user", scope: "document" },
    );

    let cleanedUp = false;

    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;

      yStoreMap.unobserve(handleYjsUpdate);
      cleanupStoreListen();

      if (canvasCleanupRef && canvasCleanupRef.current === cleanup) {
        canvasCleanupRef.current = null;
      }
    };

    if (canvasCleanupRef) {
      canvasCleanupRef.current = cleanup;
    }

    return cleanup;
  }, [sharedDoc, editorReady, canvasCleanupRef]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        paddingTop: "7px",
        paddingLeft: "0px",
        boxSizing: "border-box",
      }}>
      <ResizableCardWrapper style={{ padding: "0 0 5px 0" }}>
        <DevroomCard
          name="Canvas"
          icon={<Paintbrush size={16} />}
          color="#ef4444"
          fontSize="20px"
          style={{ overflow: "hidden" }}>
          <div
            style={{
              width: "100%",
              height: "100%",
              position: "relative",
              overflow: "hidden",
              borderRadius: "0 0 12px 12px",
            }}>
            <Tldraw
              onMount={(editor) => {
                editorRef.current = editor;
                editor.updateInstanceState({ isReadonly: Boolean(readOnly) });
                setEditorReady(true);
              }}
            />
          </div>
        </DevroomCard>
      </ResizableCardWrapper>
    </div>
  );
}
