-- Store uploaded files (offer letters, report attachments) in the database
CREATE TABLE "InternshipDocumentContent" (
    "documentId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,

    CONSTRAINT "InternshipDocumentContent_pkey" PRIMARY KEY ("documentId")
);

ALTER TABLE "InternshipDocumentContent" ADD CONSTRAINT "InternshipDocumentContent_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "InternshipDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
