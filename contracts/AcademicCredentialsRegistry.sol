// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AcademicCredentialsRegistry {
    
    // Credential lifecycle status
    enum CredentialStatus { None, Valid, Suspended, Revoked }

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

    // Shared Custom Errors
    error UnauthorizedAccess();
    error InvalidAddress();
    error InvalidInput();
    error UniversityAlreadyAuthorized();
    error UniversityNotAuthorized();
    error CredentialAlreadyExists();
    error CredentialNotFound();
    error InvalidCredentialStatus();

    // Shared Events
    event UniversityAuthorized(address indexed universityAddress, string name);
    event UniversityRemoved(address indexed universityAddress);
    event CredentialIssued(bytes32 indexed credentialId, address indexed issuer, bytes32 credentialHash);
    event CredentialRevoked(bytes32 indexed credentialId, address indexed issuer, uint256 revokedAt);
    event CredentialSuspended(bytes32 indexed credentialId, address indexed issuer, uint256 suspendedAt);
    event CredentialReinstated(bytes32 indexed credentialId, address indexed issuer, uint256 reinstatedAt);
    event BatchCredentialsIssued(address indexed issuer, uint256 count);

    constructor() {
        admin = msg.sender;
    }

       // ===================== Modifiers =====================

    modifier onlyAdmin() {
        if (msg.sender != admin) revert UnauthorizedAccess();
        _;
    }

    modifier onlyAuthorizedUniversity() {
        if (!universities[msg.sender].isAuthorized) revert UnauthorizedAccess();
        _;
    }

    // ===================== Access Control =====================

    function authorizeUniversity(address universityAddress, string calldata name)
        external
        onlyAdmin
    {
        if (universityAddress == address(0)) revert InvalidAddress();
        if (bytes(name).length == 0) revert InvalidInput();
        if (universities[universityAddress].isAuthorized) revert UniversityAlreadyAuthorized();

        universities[universityAddress] = University({
            name: name,
            isAuthorized: true,
            registeredAt: block.timestamp
        });

        emit UniversityAuthorized(universityAddress, name);
    }

    function removeUniversity(address universityAddress) external onlyAdmin {
        if (universityAddress == address(0)) revert InvalidAddress();
        if (!universities[universityAddress].isAuthorized) revert UniversityNotAuthorized();

        delete universities[universityAddress];

        emit UniversityRemoved(universityAddress);
    }

        // ===================== Credential Issuance  =====================

    function issueCredential(bytes32 credentialId, bytes32 credentialHash)
        external
        onlyAuthorizedUniversity
    {
        if (credentialId == bytes32(0) || credentialHash == bytes32(0)) revert InvalidInput();
        if (credentials[credentialId].status != CredentialStatus.None) revert CredentialAlreadyExists();

        credentials[credentialId] = Credential({
            credentialHash: credentialHash,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            revokedAt: 0,
            status: CredentialStatus.Valid
        });

        emit CredentialIssued(credentialId, msg.sender, credentialHash);
    } 

     // Credential Retrieval

    function getCredential(bytes32 credentialId)
        external
        view
        returns (Credential memory)
    {
        if (credentials[credentialId].status == CredentialStatus.None)
            revert CredentialNotFound();

        return credentials[credentialId];
    }
     // Credential Verification 

    function verifyCredential(bytes32 credentialId, bytes32 credentialHash)
        external
        view
        returns (bool)
    {
        Credential storage credential = credentials[credentialId];

        return credential.status == CredentialStatus.Valid
            && credential.credentialHash == credentialHash;
    }

        // Credential Revocation

    function revokeCredential(bytes32 credentialId)
        external
        onlyAuthorizedUniversity
    {
        Credential storage credential = credentials[credentialId];

        if (credential.status == CredentialStatus.None)
            revert CredentialNotFound();

        if (credential.issuer != msg.sender)
            revert UnauthorizedAccess();

        if (credential.status == CredentialStatus.Revoked)
            revert InvalidCredentialStatus();

        credential.status = CredentialStatus.Revoked;
        credential.revokedAt = block.timestamp;

        emit CredentialRevoked(
            credentialId,
            msg.sender,
            credential.revokedAt
        );
    }

    //Suspend Credential
    function suspendCredential(bytes32 credentialId) external onlyAuthorizedUniversity {
    
        Credential storage cred = credentials[credentialId];
        if (cred.status == CredentialStatus.None) revert CredentialNotFound();
        if (cred.status != CredentialStatus.Valid) revert InvalidCredentialStatus();
        if (cred.issuer != msg.sender) revert UnauthorizedAccess();

        cred.status = CredentialStatus.Suspended;
        emit CredentialSuspended(credentialId, msg.sender, block.timestamp);
    }

    //Reinstate Credential
    function reinstateCredential(bytes32 credentialId) external onlyAuthorizedUniversity {
        
        Credential storage cred = credentials[credentialId];
        if (cred.status == CredentialStatus.None) revert CredentialNotFound();
        if (cred.status != CredentialStatus.Suspended) revert InvalidCredentialStatus();
        if (cred.issuer != msg.sender) revert UnauthorizedAccess();
       
        cred.status = CredentialStatus.Valid;
        emit CredentialReinstated(credentialId, msg.sender, block.timestamp);

    }

}

