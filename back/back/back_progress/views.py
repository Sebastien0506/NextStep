from django.shortcuts import render
from django.middleware.csrf import get_token
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse
from rest_framework.response import Response
from back.back_progress.models import User, Project, Objective, Message
from back.back_progress.services.serializer import UserSerializer, LoginSerializer, UpdateUserSerializer, ProjectSerializer, ObjectiveSerializer, MessageSerializer
from rest_framework_simplejwt.exceptions import AuthenticationFailed, TokenError
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from rest_framework import status, serializers
from django.contrib.auth import authenticate, get_user_model
from django.dispatch import receiver
from django.core.mail import EmailMultiAlternatives, EmailMessage
from django.template.loader import render_to_string
from django.urls import reverse
from django_rest_passwordreset.signals import reset_password_token_created
from django.db import DatabaseError, transaction
from django.conf import settings
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
import os
#On crée le jeton csrf
@ensure_csrf_cookie
def get_csrf(request) :
    return JsonResponse({"token": get_token(request)})

def get_token_for_user(user) :
    #On vérifie ue l'utilisateur est actif
    if not user.is_active :
        raise AuthenticationFailed("Utilisateur non connecté")
    
    #On génère le token
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access' : str(refresh.access_token)
    }

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def check_login(request) :
    #On récupère le cookie
    token = request.COOKIES.get("access_token")

    if not token :
        return Response({"isLogged": False})
    
    try :
        #On valide le token
        validated_token = AccessToken(token)

        user_id = validated_token["user_id"]
        User = get_user_model()

        is_logged = User.objects.filter(pk=user_id, is_active=True).exists()
        
        #On récupère is_staff
        user_is_staff = User.objects.filter(pk=user_id, is_staff=True).exists()
        print("Valeur de user_si_staff :", user_is_staff, flush=True)
        return Response({"isLogged": is_logged, "isStaff": user_is_staff})
    except (TokenError, KeyError) :
        return Response({"isLogged": False, "isStaff": False})

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request) :

    #On récupère les données utilisateur
    username: str = request.data.get("username")
    last_name: str =request.data.get("last_name")
    email: str = request.data.get("email")
    password: str = request.data.get("password")

    #On vérifie que tous les champs sont présent
    if not username or not last_name or not email or not password :
        return Response(
            {
               "error" : "Un champs est manquant"
            }
        )
    
    #On initialise le serializer
    serializer = UserSerializer(data={
        "username": username,
        "last_name": last_name,
        "email": email,
        "password": password
    })
    #On vérifie que le serializer est valide
    if serializer.is_valid() :
        #Si il est valide on le sauvegarde
        user = serializer.save()

        #On appel la fonction pour générer le token
        tokens = get_token_for_user(user)

        response = Response(
            {"success" : "Utilisateur crée avec succès."},
            status=status.HTTP_201_CREATED
        )

        #On met dans les cookie le jwt
        response.set_cookie(
            key="access_token",
            value=tokens["access"],
            httponly=True,
            secure=False,
            samesite="Lax",
            max_age=300
        )
        response.set_cookie(
            key="refresh_token",
            value=tokens["refresh"],
            httponly=True,
            secure=False,
            samesite="Lax",
            max_age=300
        )
        return response
    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["POST"])
@permission_classes([AllowAny])
def login(request) :

    #On récupère les données
    email: str = request.data.get("email")
    password: str = request.data.get("password")

    #On vérifie que les champs email et password sont bien présent
    if not email or not password :
        return Response(
            {"error": "Un champs est manquant."},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    #On initialise le serializer
    serializer = LoginSerializer(data={"email": email, "password": password})

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    #On identifie l'utilisateur
    user = authenticate(
         request,
         email=email,
         password=password
    )

    #Si aucun utilisateur
    if user is None :
        return Response(
            {"error" : "Email ou mot de passe incorrect"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    #On génère le token
    token = get_token_for_user(user)

    #On envoi la reponse
    response = Response(
        {
            "success": "Connexion réussie"
            
        },
        status=status.HTTP_200_OK
    )
    response.set_cookie(
        key="access_token",
        value=token["access"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=300,
    )
    response.set_cookie(
        key="refresh_token",
        value=token["refresh"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=300
    )

    return response

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request) :

    #On récupère le refresh_token dans la requête
    refresh_token = request.COOKIES.get("refresh_token")

    #Si aucun refresh_token est présent on envoi un message d'erreur
    if refresh_token :
        try :
            token = RefreshToken(refresh_token)
            token.blacklist()

        except TokenError :
            pass

        #On envoi la réponse
        response = Response(
            {
                "message" : "Déconnexion réussie"
            },
            status=status.HTTP_200_OK
        )
        #On les supprime aussi dans le navigateur
        response.delete_cookie("access_token", path="/")
        response.delete_cookie("refresh_token", path="/")

        return response

    



@receiver(reset_password_token_created)
def password_reset_token_created(sender, instance, reset_password_token, *args, **kwargs) :
    
    context = {
        'current_user': reset_password_token.user,
        'username' : reset_password_token.user.username,
        'email' : reset_password_token.user.email,
        'reset_password_url': (
            f"http://localhost:8080/reset_password"
            f"?token={reset_password_token.key}"
        )
    }

    email_html_message = render_to_string('email/user_reset_password.html', context)
    email_plaintext_message = render_to_string('email/user_reset_password.txt', context)

    msg = EmailMultiAlternatives(
        "Réinitialisation de mot de passe pour le site {title}".format(title="NextStep"),
        #Message
        email_plaintext_message,
        #From
        settings.DEFAULT_FROM_EMAIL,
        #to:
        [reset_password_token.user.email]
    )

    msg.attach_alternative(email_html_message, "text/html")
    msg.send(fail_silently=False)
    

#View pour récupérer les informations de l'utilisateur
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request) :
    #on récupère l'utilisateur depuis la requête
    user = request.user
    #Si aucun user on renvoi un message d'erreur
    if not user :
        return Response(
            {
                "error" : "Impossible de récupérer les données utilisateurs"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    #Si on trouve le user on renvoi la reponse
    return Response({
        "id": user.id,
        "username": user.username,
        "last_name": user.last_name,
        "email": user.email
    })

@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_user(request) :

    #On initialise le serializer
    serializer = UpdateUserSerializer(request.user, data=request.data, partial=True)

    #Si le serializer n'est pas valide on renvoi un message d'erreur
    if not serializer.is_valid() :
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try : 
        serializer.save()

        return Response(
            {
                "success" : "Données modifier avec succès."
            },
            status=status.HTTP_200_OK
        )
    except Exception as e :
        return Response(
            {
                "error" : "Erreur lors de la modification: {e}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def createProject(request) :

   

    serializer = ProjectSerializer(data=request.data)

    #Si le serializer n'est pas valide on renvoi un message d'erreur
    if not serializer.is_valid() :
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
    #On sauvegarde le serializer
    try :
        serializer.save(user=request.user)

        return Response(
            {
                "success" : "Projet crée avec succès."
            },
            status=status.HTTP_201_CREATED
        )
    except Exception as e:
        return Response(
            {
                "error": f"Erreur lors de la création du projet : {e}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_my_project(request):

    #On récupère les projet de l'utilisateur
    projects = Project.objects.filter(user=request.user)

    serializer = ProjectSerializer(projects, many=True)
    print(projects)

    return Response(
        serializer.data,

        status=status.HTTP_200_OK
    )
#SERT A MODIFIER L'ÉTAT DES OBJECTIF
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_objectif(request) :
    
    #On récupère les objective
    objectives : list =  request.data.get("objectives")
    if not isinstance(objectives, list) :
        return Response(
            {
                "error" : "Les objectif ne sont pas une liste"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    try :

        with transaction.atomic() :
            for objectif in objectives:
                objective = Objective.objects.filter(
                    id=objectif["id"],
                    project__user=request.user
                ).first()

                if objective is None :
                    raise serializers.ValidationError("Objectif introuvable")

                #On initialise le serializer
                serializer = ObjectiveSerializer(objective, data={"is_completed": objectif["is_completed"]}, partial=True)

                #On essaye de sauvegarder les données
                
                    #Si le serializer n'est pas valide
                if not serializer.is_valid() :
                    return Response(
                        serializer.errors,
                        status=status.HTTP_400_BAD_REQUEST
                    )
                serializer.save()

                
            return Response(
                {
                    "success" : "Modification réussi"
                },
                status=status.HTTP_200_OK
            )
    except DatabaseError :
                return Response(
                    {
                        "error" : "Erreur lors de l'enregistrement"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
#SERT A MODIFIER LE PROJET
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_project(request, project_id) :

    #On récupère le projet dans la db 
    project = Project.objects.filter(
        id=project_id,
        user=request.user
    ).first()

    #si le projet n'existe pas 
    if project is None :
        return Response(
            {
                "error" : "Le projet n'existe pas"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try :

        #On initiliase le serializer en lui passant le projet
        serializer = ProjectSerializer(project, data=request.data, partial=True)
        #Si le serializer n'est pas valide on renvoi un message d'erreur
        if not serializer.is_valid() :
            return Response(
                {"error" : "Erreur lors e la modification"},
                status=status.HTTP_400_BAD_REQUEST
            )
        #Si il est valide on le sauvegarde
        serializer.save()
        #On retourne la réponse
        return Response(
            {
                "success": "Projet modifier avec succès"
            },
            status=status.HTTP_200_OK
        )
    #On gère les exceptions
    except Exception as e :
        return Response(
            {
                "error" : f"Erreur {e}"
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_project(request, project_id) :

    #On vérifie que le projet appartient bien a l'utilisateur
    project = Project.objects.filter(id=project_id, user=request.user).first()

    if project is None :
        return Response(
            {
                "error" : "Le projet est introuvble"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    
    try:
        
        #On supprime le projet
        project.delete()

        return Response(
            {
                    "success": "Projet supprimer avec succès."
            },
            status=status.HTTP_200_OK
        )
    
    except Exception:
        return Response (
            {
                "error" : f"Erreur lors de la suppression"
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_objectif(request, objectif_id) :

    if not objectif_id :
        return Response(
            {
                "error" : "Id de l'objectif a supprimer manquant"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    #On récupère l'objectif
    objectif = Objective.objects.filter(id=objectif_id).first()

    if objectif is None :
        return Response(
            {
                "error" : "Objectif introuvable"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try :
        objectif.delete()

        return Response(
            {
                "success" : "Suppression de l'objectif réussi."
            },
            status=status.HTTP_200_OK
        )
    
    except Exception as e :
        return Response(
            {
                "error" : f"Erreur lors de la suppression de l'objectfi: {e}"
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    

@api_view(["POST"])
@permission_classes([AllowAny])
def contact(request) :

    #On récupère l'utilisateur
    user = request.user

    #On récupère l'email
    email = request.data.get("email")

    print("Reception des données:", request.data, flush=True)

    if not email :
        return Response(
            {
                "error" : "Email manquant."
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    #On récupère le sujet
    subject = request.data.get("subject")

    print("Subject", subject, flush=True)
    #Si aucun sujet on renvoi une erreur
    if not subject :
        return Response(
            {
                "error" : "Aucun sujet donné"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    #On récupère le message
    content = request.data.get("content")
    print("Content", content, flush=True)
    #Si aucun message on renvoie une erreur
    if not content :
        return Response(
            {
                "error" : "Aucun message"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    #On stock dans data le username, le message, et le sujet
    data = {
        "email": email,
        "content": content,
        "subject": subject
    }
    #On initialise le serializer
    serializer = MessageSerializer(data=data )
    print("serializer", serializer.initial_data, flush=True)
    try :
        #Si le serializer est valide on le sauvegarde
        if serializer.is_valid() :
            print("Données validées :", serializer.validated_data, flush=True)
            serializer.save(
                user=user if user.is_authenticated else None
            )
            print("Message sauvegardé", flush=True)

            #On fait le template  
            html_content = render_to_string('email/contact.html', {
                    'user_name': 'Django Developper',
                    'user_email': 'delivered@resend.dev',
                    'dashboard_url': 'https://example.com/dashboard',
                    })
            #On crée le message
            message = EmailMessage(
                    subject="Welcome to Our Service!",
                    body=html_content,
                    from_email=" Acme <onboarding@resend.dev>",
                    to=[os.environ.get("EMAIL_ADRESS")]
                    )
            #On envoi le message
            message.content_subtype = "html"
            message.send()

                    
            return Response (
                {
                    "success" : "Votre demande à bien été envoyer"
                },
                status=status.HTTP_200_OK
            )
        else :
            print("Erreurs serializer :", serializer.errors, flush=True)

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
    #On retourne une erreur
    except Exception as e:
        print("Erreur :", str(e), flush=True)
        return Response(
            serializer.errors,
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(["GET"])
@permission_classes([IsAdminUser])
def get_message(request) :
    #On récupère les message
    messages = Message.objects.all()

    #Si aucun message on renvoi un message
    if not messages :
        return Response(
            {
                "error" : "Aucun message"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = MessageSerializer(messages, many=True)

    #On envoi les données
    return Response(serializer.data)

@api_view(["POST"])
@permission_classes([IsAdminUser])
def update_message(request, messageId) :

    #On vérifie si le message existe en base de données
    message = Message.objects.filter(id=messageId).first()
    print("Message :", message, flush=True)
    #Si le message n'existe pas on renvoi une erreur
    if not message :
        return Response(
            {
                "error" : "Aucun message trouvée."
            },
            status=status.HTTP_404_NOT_FOUND
        )
    
    #On initialise le serializer
    serializer = MessageSerializer(message, data=request.data, partial= True)
    print("Valeur du serializer : ", serializer.initial_data, flush=True)
    try :
        #Si le serializer est valide on sauvegarde
        if serializer.is_valid() :
            serializer.save()

            return Response(
                    {
                        "success" : "Message modifier avec succès."
                    },
                    status=status.HTTP_200_OK
                )
        print("Erreur du serializer :", serializer.errors, flush=True)
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e :
        print("Erreur lors de la sauvegarde:", str(e), flush=True)

        return Response(
            {"error" : "Erreur lors de la sauvegarde."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def delete_message(request, message_id):

    #On récupère le message
    message = Message.objects.filter(id=message_id).first()

    #Si aucun message on renvoi un message d'erreur
    if not message :
        return Response(
            {
                "error" : "Aucun message trouvée."
            },
            status=status.HTTP_404_NOT_FOUND
        )
    
    try :
        message.delete()

        return Response(
            {
                "success" : "Message suprimer avec succès."
            },
            status=status.HTTP_200_OK
        )
    
    except Exception as e :
        print("Erreur lors de la suppression du message.", str(e))

        return Response(
            {
                "error" : "Une erreur est survenue lors de la suppression du message."
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    

        





    







