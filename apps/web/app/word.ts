import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";

export async function wordFile(title: string, text: string) {
  const paragraphs = text.split("\n").map((line) => {
    const quote = line.startsWith("> ");
    const source = line.startsWith("Fonte — ");
    const heading = line.startsWith("## ");
    const bullet = line.startsWith("- ");
    return new Paragraph({
      heading: heading ? HeadingLevel.HEADING_2 : undefined,
      bullet: bullet ? { level: 0 } : undefined,
      indent: quote ? { left: 480 } : undefined,
      spacing: { after: 90 },
      children: [
        new TextRun({
          text: line.slice(quote || bullet ? 2 : heading ? 3 : 0),
          italics: quote,
          ...(source ? { size: 20, color: "425574" } : {}),
        }),
      ],
    });
  });
  return Packer.toBlob(
    new Document({
      title,
      creator: "Atlas",
      sections: [
        {
          children: [
            new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
            ...paragraphs,
          ],
        },
      ],
    }),
  );
}
