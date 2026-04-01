export interface SignupBody {
    name : string
    email : string
    password : string
}

export interface LoginBody {
    email : string
    password : string
}

export interface CreateRoom {
    name : string
}
export interface JoinRoom {
    
}

export enum HTTPstatus {
    OK = 200,
    BAD_REQUEST = 400,
    Created = 201,
    Conflict = 409,
    Servererror = 500,
    Invalid = 401
}
