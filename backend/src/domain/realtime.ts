export type Session = {
    userId: string;
    presentationId: string;
    token: string;
    alive: boolean;
};

export type ChangeSource = {
    clientId: string;
    requestId: string;
};

export type JoinMessage = {
    type: 'join';
    presentationId: string;
    token: string;
};