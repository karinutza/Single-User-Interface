import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { usersRepository } from '../users/users.repository';

export const authService = {
  async login(email: string, passwordString: string) {
    // 1. Căutăm utilizatorul în baza de date
    const user = await usersRepository.findByEmail(email);
    if (!user) {
      throw new Error('Email sau parolă incorectă.');
    }

    // 2. Verificăm parola (comparăm ce a scris cu ce e criptat în DB)
    // NOTĂ: Presupunem că în DB ai coloana 'Password'
    const isPasswordValid = await bcrypt.compare(passwordString, user.Password);
    if (!isPasswordValid) {
      throw new Error('Email sau parolă incorectă.');
    }

    // 3. Generăm token-ul (JWT)
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET nu este configurat în fișierul .env');
    }

    // Aici punem în token ce date vrem să "care" după el (ex: ID și Rol)
    const token = jwt.sign(
      { id: user.Id, role: user.Role }, 
      secret, 
      { expiresIn: '8h' } // Token-ul expiră în 8 ore
    );

    // Returnăm token-ul, dar FĂRĂ parola utilizatorului
    const { Password, ...userWithoutPassword } = user;
    
    return {
      token,
      user: userWithoutPassword
    };
  }
};