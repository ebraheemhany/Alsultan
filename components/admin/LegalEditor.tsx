"use client";

import { saveLegal } from "@/app/admin/actions";
import type { LegalDocument } from "@/content/legal";
import type { LegalKey } from "@/lib/data/legal";
import { Editor, emptyText, Repeater, TextField } from "./editor";
import { Panel } from "./ui";

export function LegalEditor({ document, content }: { document: LegalKey; content: LegalDocument }) {
  return (
    <Editor initial={content} onSave={(value) => saveLegal(document, value)}>
      {(value, update) => (
        <>
          <Panel className="space-y-5">
            <TextField label="عنوان الصفحة" value={value.title} onChange={(title) => update({ title })} />
            <TextField label="المقدمة" rows={2} value={value.intro} onChange={(intro) => update({ intro })} />
            <TextField label="وصف نتيجة البحث في جوجل" rows={2} value={value.metaDescription} onChange={(metaDescription) => update({ metaDescription })} />
          </Panel>
          <Panel title="البنود">
            <Repeater
              items={value.sections}
              onChange={(sections) => update({ sections })}
              create={() => ({ title: emptyText(), text: emptyText() })}
              max={40}
              addLabel="إضافة بند"
              itemLabel="بند"
            >
              {(section, change) => (
                <>
                  <TextField label="العنوان" value={section.title} onChange={(title) => change({ title })} />
                  <TextField label="النص" rows={3} value={section.text} onChange={(text) => change({ text })} />
                </>
              )}
            </Repeater>
          </Panel>
        </>
      )}
    </Editor>
  );
}
