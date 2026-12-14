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
        uint40 issuedAt;
        uint40 revokedAt;
        CredentialStatus status;
    }

    // State variables
    address public admin;
    address public pendingAdmin;
    bool public paused;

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
    error ContractPaused();
    error AlreadyPaused();
    error NotPaused();

    // Shared Events
    event UniversityAuthorized(address indexed universityAddress, string name);
    event UniversityRemoved(address indexed universityAddress);
    event CredentialIssued(bytes32 indexed credentialId, address indexed issuer, bytes32 credentialHash);
    event CredentialRevoked(bytes32 indexed credentialId, address indexed issuer, uint256 revokedAt);
    event CredentialSuspended(bytes32 indexed credentialId, address indexed issuer, uint256 suspendedAt);
    event CredentialReinstated(bytes32 indexed credentialId, address indexed issuer, uint256 reinstatedAt);
    event BatchCredentialsIssued(address indexed issuer, uint256 count);
    event AdminTransferStarted(address indexed currentAdmin, address indexed pendingAdmin);
    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);
    event Paused(address indexed by);
    event Unpaused(address indexed by);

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

    modifier whenNotPaused() {
        if (paused) revert ContractPaused();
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
        whenNotPaused
    {
        if (credentialId == bytes32(0) || credentialHash == bytes32(0)) revert InvalidInput();
        if (credentials[credentialId].status != CredentialStatus.None) revert CredentialAlreadyExists();

        credentials[credentialId] = Credential({
            credentialHash: credentialHash,
            issuer: msg.sender,
           issuedAt: uint40(block.timestamp),
            revokedAt: 0,
            status: CredentialStatus.Valid
        });

        emit CredentialIssued(credentialId, msg.sender, credentialHash);
    } 

  // ===================== Batch Issuance =====================

    uint256 public constant MAX_BATCH_SIZE = 50;

    function batchIssueCredentials(bytes32[] calldata credentialIds, bytes32[] calldata credentialHashes)
        external
        onlyAuthorizedUniversity
        whenNotPaused
    {
        if (credentialIds.length == 0) revert InvalidInput();
        if (credentialIds.length > MAX_BATCH_SIZE) revert InvalidInput();
        if (credentialIds.length != credentialHashes.length) revert InvalidInput();

        for (uint256 i = 0; i < credentialIds.length; i++) {
            if (credentialIds[i] == bytes32(0) || credentialHashes[i] == bytes32(0)) revert InvalidInput();
            if (credentials[credentialIds[i]].status != CredentialStatus.None) revert CredentialAlreadyExists();

            credentials[credentialIds[i]] = Credential({
                credentialHash: credentialHashes[i],
                issuer: msg.sender,
                issuedAt: uint40(block.timestamp),
                revokedAt: 0,
                status: CredentialStatus.Valid
            });

            emit CredentialIssued(credentialIds[i], msg.sender, credentialHashes[i]);
        }

        emit BatchCredentialsIssued(msg.sender, credentialIds.length);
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
        credential.revokedAt = uint40(block.timestamp);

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
    function reinstateCredential(bytes32 credentialId) external onlyAuthorizedUniversity whenNotPaused {
        
        Credential storage cred = credentials[credentialId];
        if (cred.status == CredentialStatus.None) revert CredentialNotFound();
        if (cred.status != CredentialStatus.Suspended) revert InvalidCredentialStatus();
        if (cred.issuer != msg.sender) revert UnauthorizedAccess();
       
        cred.status = CredentialStatus.Valid;
        emit CredentialReinstated(credentialId, msg.sender, block.timestamp);

    }

    // ===================== Security =====================

    //Transfer Admin (Step 1)
    function transferAdmin(address newAdmin) external onlyAdmin {
        if (newAdmin == address(0)) revert InvalidAddress();

        pendingAdmin = newAdmin;

        emit AdminTransferStarted(msg.sender, newAdmin);
    }

    //Accept Admin (Step 2)
    function acceptAdmin() external {
        if (msg.sender != pendingAdmin) revert UnauthorizedAccess();

        address previousAdmin = admin;
        admin = msg.sender;
        pendingAdmin = address(0);

        emit AdminTransferred(previousAdmin, msg.sender);
    }

    //Pause Contract
    function pause() external onlyAdmin {
        if (paused) revert AlreadyPaused();

        paused = true;

        emit Paused(msg.sender);
    }

    //Unpause Contract
    function unpause() external onlyAdmin {
        if (!paused) revert NotPaused();

        paused = false;

        emit Unpaused(msg.sender);
    }

}
