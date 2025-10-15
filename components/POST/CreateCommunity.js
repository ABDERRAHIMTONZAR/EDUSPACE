import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TopSecondNav from './ReusableComponents/TopSecondNav';
import { useUserStore } from '../../Zustand/store';
const CreateCommunity = () => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const navigation = useNavigation();
    const {user} = useUserStore();
    // Hardcoded creator ID for now — replace with dynamic ID later (e.g., from auth context)
    const creatorId =user.id ;

    const handleCreate = async () => {
        if (!name.trim() || !description.trim()) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs");
            return;
        }

        try {
            const response = await fetch("http://172.20.10.5:6005/createCommunaute", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nom: name,
                    description: description,
                    idUCreateurDeContenu: creatorId,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                Alert.alert("Succès", "Communauté créée avec succès");
                // Optionally reset the form
                setName('');
                setDescription('');
                navigation.goBack(); // Or navigate to another screen
            } else {
                Alert.alert("Erreur", data.message || "Erreur lors de la création");
            }
        } catch (error) {
            console.error("Erreur:", error);
            Alert.alert("Erreur", "Une erreur est survenue");
        }
    };

    return (
        <View style={styles.container}>
            <TopSecondNav title="Créer une communauté" />

            <View style={styles.form}>
                <TextInput
                    style={styles.input}
                    placeholder="Nom de la communauté"
                    value={name}
                    onChangeText={setName}
                />

                <TextInput
                    style={[styles.input, { height: 80 }]}
                    placeholder="Description"
                    multiline
                    value={description}
                    onChangeText={setDescription}
                />

                <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
                    <Text style={styles.createButtonText}>Créer</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default CreateCommunity;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    form: {
        padding: 20,
        marginTop: 30,
    },
    input: {
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginBottom: 15,
    },
    createButton: {
        backgroundColor: '#4CC9FE',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    createButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
