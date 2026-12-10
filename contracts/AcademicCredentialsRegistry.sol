// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AcademicCredentialsRegistry {
    
    // Credential lifecycle status
    enum CredentialStatus { None, Valid, Revoked }

    // Authorized university details
    struct University {
        string name;
        bool isAuthorized;
        uint256 registeredAt;
    }

    // Academic credential record (stores cryptographic hash only for privacy)
    struct Credential {
        bytes32 credentialHash;
        address issuer;
        uint256 issuedAt;
        uint256 revokedAt;
        CredentialStatus status;
    }

    // State variables
    address public admin;

    // Mappings
    mapping(address => University) public universities;
    mapping(bytes32 => Credential) public credentials;

    // Events
    event UniversityAuthorized(address indexed universityAddress, string name);
    event UniversityRemoved(address indexed universityAddress);
    event CredentialIssued(bytes32 indexed credentialId, address indexed issuer, bytes32 credentialHash);
    event CredentialRevoked(bytes32 indexed credentialId, address indexed issuer, uint256 revokedAt);

    constructor() {
        admin = msg.sender;
    }
}