export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  fullDescription: string;
  year: string;
  role: string;
  images: string[];
  thumbnail: string | null;
  color: string;
  featured: boolean;
  createdAt: string;
}

export interface Profile {
  name: string;
  title: string;
  bio: string;
  longBio: string;
  avatar: string | null;
  email: string;
  location: string;
  social: {
    instagram: string;
    dribbble: string;
    behance: string;
    linkedin: string;
  };
}

export interface Talk {
  id: number;
  title: string;
  event: string;
  videoUrl: string;
  date: string;
}

export interface TypeSpecimen {
  id: number;
  name: string;
  description: string;
  pdfUrl: string | null;
  imageUrl: string | null;
}

export interface User {
  id: number;
  username: string;
}
