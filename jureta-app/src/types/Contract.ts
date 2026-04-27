export interface Contract {
    id: string;
    terms: string;
    title: string;
    parties: string[];
    createdAt: string;
    updatedAt: string;
    validityDate: string;
    parsedTerms: string[];
    contractStatus: 'draft' | 'active' | 'terminated' | 'expired';
    contractType: 'NDA' | 'Service Agreement' | 'Lease' | 'Employment' | 'Sales' | 'Other';
}