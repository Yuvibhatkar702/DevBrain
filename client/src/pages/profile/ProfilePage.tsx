import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Camera, Mail, Shield, Code, BookOpen, Brain, Star } from 'lucide-react';
import { Button, Card, CardContent, Input } from '@/components/ui';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('Alex Developer');

  const stats = [
    { label: 'Technologies', value: '12', icon: <Code className="h-5 w-5 text-blue-500" /> },
    { label: 'Topics Done', value: '45', icon: <BookOpen className="h-5 w-5 text-green-500" /> },
    { label: 'Problems', value: '120', icon: <Brain className="h-5 w-5 text-purple-500" /> },
    { label: 'Notes', value: '89', icon: <Star className="h-5 w-5 text-yellow-500" /> },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8 p-6">
      <Card className="overflow-hidden border-0 shadow-lg relative bg-gradient-to-br from-primary/20 via-background to-background">
        <div className="h-32 bg-primary/20 absolute top-0 left-0 w-full" />
        <CardContent className="p-8 pt-20 relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-end">
          <div className="relative">
            <div className="h-32 w-32 rounded-full border-4 border-background bg-muted flex items-center justify-center text-4xl font-bold shadow-xl overflow-hidden">
              AD
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors shadow-lg">
                <Camera className="h-4 w-4" />
              </button>
            )}
          </div>
          
          <div className="flex-1 space-y-1">
            {isEditing ? (
              <Input className="text-2xl font-bold max-w-sm" value={name} onChange={e => setName(e.target.value)} />
            ) : (
              <h1 className="text-4xl font-bold">{name}</h1>
            )}
            <div className="flex items-center text-muted-foreground gap-2">
              <Mail className="h-4 w-4" /> alex@example.com
            </div>
            <div className="flex items-center text-muted-foreground gap-2 text-sm">
              <Shield className="h-4 w-4" /> Member since Jan 2024
            </div>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button onClick={() => setIsEditing(false)}>Save Changes</Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-bold mb-4">Learning Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(stat => (
            <Card key={stat.label} className="bg-card/50 backdrop-blur">
              <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                <div className="mb-2 p-3 bg-muted rounded-full">{stat.icon}</div>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
}