import path from "node:path";
import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Font,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { CvModel } from "./types";

const fontDir = path.join(process.cwd(), "fonts");
let registered = false;
function ensureFonts() {
  if (registered) return;
  Font.register({
    family: "Roboto",
    fonts: [
      { src: path.join(fontDir, "Roboto-Regular.woff"), fontWeight: "normal" },
      { src: path.join(fontDir, "Roboto-Bold.woff"), fontWeight: "bold" },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}

const NAVY = "#1f3864";
const INK = "#202020";
const GRAY = "#595959";

const s = StyleSheet.create({
  page: {
    fontFamily: "Roboto",
    fontSize: 9.5,
    color: INK,
    lineHeight: 1.3,
    paddingTop: 34,
    paddingBottom: 32,
    paddingHorizontal: 40,
  },
  name: { fontSize: 21, fontWeight: "bold", color: NAVY, lineHeight: 1.1 },
  role: {
    fontSize: 10.5,
    color: NAVY,
    lineHeight: 1.2,
    marginTop: 1,
    marginBottom: 8,
  },
  contactRow: { flexDirection: "row", marginBottom: 8 },
  contactCol: { flexDirection: "column", width: "50%" },
  contactLine: { flexDirection: "row", marginBottom: 1.5 },
  contactLabel: { fontWeight: "bold", width: 52 },
  contactValue: { flexShrink: 1 },
  para: { marginBottom: 6 },
  labeled: { marginBottom: 6 },
  label: { fontWeight: "bold" },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "bold",
    color: NAVY,
    borderBottomWidth: 1,
    borderBottomColor: NAVY,
    paddingBottom: 1.5,
    marginTop: 9,
    marginBottom: 5,
  },
  entryTitle: { fontSize: 10, fontWeight: "bold", color: INK },
  entryDates: {
    fontSize: 8.5,
    color: GRAY,
    marginBottom: 2,
  },
  entrySub: { color: INK },
  entry: { marginBottom: 7 },
  bulletRow: { flexDirection: "row", marginBottom: 1.5, paddingLeft: 10 },
  bulletDot: { width: 10 },
  bulletText: { flexShrink: 1 },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.map((b, i) => (
        <View key={i} style={s.bulletRow}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{b}</Text>
        </View>
      ))}
    </>
  );
}

function ContactLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.contactLine}>
      <Text style={s.contactLabel}>{label}</Text>
      <Text style={s.contactValue}>{value}</Text>
    </View>
  );
}

function Entries({ items }: { items: CvModel["professional"] }) {
  return (
    <>
      {items.map((e, i) => (
        <View key={i} style={s.entry} wrap={false}>
          <Text>
            <Text style={s.entryTitle}>{e.org}</Text>
            {e.role ? <Text style={s.entrySub}> | {e.role}</Text> : null}
          </Text>
          {e.dates ? <Text style={s.entryDates}>{e.dates}</Text> : null}
          <Bullets items={e.bullets} />
        </View>
      ))}
    </>
  );
}

function CvDocument({ model }: { model: CvModel }) {
  const c = model.contact;
  return (
    <Document
      title={`${model.header.name} — ${model.variant === "short" ? "Resume" : "CV"}`}
      author={model.header.name}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{model.header.name}</Text>
        <Text style={s.role}>{model.header.role}</Text>

        <View style={s.contactRow}>
          <View style={s.contactCol}>
            {c.address ? <ContactLine label="Address" value={c.address} /> : null}
            {c.phone ? <ContactLine label="Phone" value={c.phone} /> : null}
            {c.email ? <ContactLine label="E-mail" value={c.email} /> : null}
          </View>
          <View style={s.contactCol}>
            {c.github ? <ContactLine label="Github" value={c.github} /> : null}
            {c.web ? <ContactLine label="Web" value={c.web} /> : null}
            {c.linkedin ? <ContactLine label="Linkedin" value={c.linkedin} /> : null}
          </View>
        </View>

        {model.summary ? <Text style={s.para}>{model.summary}</Text> : null}

        {model.skills.length > 0 && (
          <Text style={s.labeled}>
            <Text style={s.label}>Skills: </Text>
            {model.skills.join(", ")}
          </Text>
        )}

        {model.certifications.length > 0 && (
          <Text style={s.labeled}>
            <Text style={s.label}>Certifications: </Text>
            {model.certifications.map((cert, i) => (
              <Text key={i}>
                {i > 0 ? ", " : ""}
                {cert.name}
                {cert.date ? <Text style={s.entrySub}> ({cert.date})</Text> : null}
              </Text>
            ))}
          </Text>
        )}

        {model.languages.length > 0 && (
          <Text style={s.labeled}>
            <Text style={s.label}>Languages: </Text>
            {model.languages.map((l, i) => (
              <Text key={i}>
                {i > 0 ? ", " : ""}
                {l.name}
                {l.level ? <Text style={s.entrySub}> ({l.level})</Text> : null}
              </Text>
            ))}
          </Text>
        )}

        {model.professional.length > 0 && (
          <View>
            <Text style={s.sectionHeader}>Professional Experience</Text>
            <Entries items={model.professional} />
          </View>
        )}

        {model.projects.length > 0 && (
          <View>
            <Text style={s.sectionHeader}>Projects</Text>
            {model.projects.map((p, i) => (
              <View key={i} style={s.entry} wrap={false}>
                <Text>
                  <Text style={s.entryTitle}>{p.name}</Text>
                  {p.url ? <Text style={s.entrySub}> | {p.url}</Text> : null}
                </Text>
                {p.description ? <Text>{p.description}</Text> : null}
                {p.techStack ? (
                  <Text style={s.entrySub}>
                    <Text style={{ fontWeight: "bold" }}>
                      Tech Stack:{" "}
                    </Text>
                    {p.techStack}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )}

        {model.volunteering.length > 0 && (
          <View>
            <Text style={s.sectionHeader}>Volunteering</Text>
            <Entries items={model.volunteering} />
          </View>
        )}

        {model.education.length > 0 && (
          <View>
            <Text style={s.sectionHeader}>Education</Text>
            {model.education.map((e, i) => (
              <View key={i} style={s.entry} wrap={false}>
                <Text style={s.entryTitle}>
                  {e.degree}
                  {e.dates ? `  ${e.dates}` : ""}
                </Text>
                {e.line ? <Text style={s.entrySub}>{e.line}</Text> : null}
                <Bullets items={e.bullets} />
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

export async function renderCvPdf(model: CvModel): Promise<Buffer> {
  ensureFonts();
  return renderToBuffer(<CvDocument model={model} />);
}
