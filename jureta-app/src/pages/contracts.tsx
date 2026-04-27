import React, { useState, useEffect} from 'react';
import { Contract } from '../types/Contract';
import { v4 as uuid } from 'uuid'; 
import { NextPage } from 'next';

const ContractsPage: NextPage = () => {

    const [terms, setTerms] = useState("");
    const [title, setTitle] = useState("");
    const [party1, setParty1] = useState("");
    const [party2, setParty2] = useState("");
    const [validityDuration, setValidityDuration] = useState<number>(1);
    const [contractType, setContractType] = useState<Contract['contractType']>('NDA');

    const [currentContract, setCurrentContract] = useState<Contract | null>(null);

    const draftContract = () => {
        const exampleContract: Contract = {
            id: uuid(),
            title: "Sample Contract",
            terms: terms,
            parties: ["Alice", "Bob"],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            parsedTerms: terms.split('\n'),
            validityDate: new Date(new Date().setFullYear(new Date().getFullYear() + validityDuration)).toISOString(),
            contractStatus: 'draft',
            contractType: contractType
        };
        setCurrentContract(exampleContract);
        console.log(currentContract);
        console.log("^^ EXAMPLE ^^^^^");
    }

    const createContract = async () => {
        if (!currentContract) {
            return console.log("Draft a contract first!");
        }

        console.log(currentContract);
        const response = await fetch('/api/contractGenerator', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentContract)
        })

        if (!response.ok) {
            console.error('Failed to create contract');
        }

        if (response.ok) {
            const data = await response.json();
            console.log('Contract created:', data);
        }
    }

    useEffect(() => {
        if (validityDuration < 1) {
            setValidityDuration(1);
        }
    }, [validityDuration])

    return (
        <div>
            Contracts Page
            <button onClick={draftContract}>
                Create Contract
            </button>
            <button onClick={createContract}>
                Submit Contract
            </button>
        </div>
    )
}

export default ContractsPage